import sys

from awsglue.context import GlueContext
from awsglue.job import Job
from awsglue.utils import getResolvedOptions
from pyspark.context import SparkContext
from pyspark.sql import functions as F
from pyspark.sql.types import ArrayType

args = getResolvedOptions(sys.argv, ["JOB_NAME", "RAW_PATH", "PROCESSED_PATH"])

sc = SparkContext()
glueContext = GlueContext(sc)
spark = glueContext.spark_session
job = Job(glueContext)
job.init(args["JOB_NAME"], args)

# ── Read raw JSON files ────────────────────────────────────────────────────────
# multiline=true: each file is a single JSON object (not newline-delimited)
raw_df = spark.read.option("multiline", "true").json(args["RAW_PATH"])

# ── Parse ingestion timestamp from the wrapper envelope ───────────────────────
raw_df = raw_df.withColumn("ingested_at", F.to_timestamp(F.col("fetched_at")))

# ── Flatten the nested `data` column ──────────────────────────────────────────
# JSONPlaceholder /posts returns an array of objects; handle both array and struct.
data_field_type = raw_df.schema["data"].dataType
if isinstance(data_field_type, ArrayType):
    flat_df = raw_df.withColumn("data", F.explode(F.col("data")))
    data_sub_fields = flat_df.schema["data"].dataType.fieldNames()
    flat_df = flat_df.select(
        "fetched_at",
        "api_url",
        "ingested_at",
        *[F.col(f"data.{f}").alias(f) for f in data_sub_fields],
    )
else:
    data_sub_fields = data_field_type.fieldNames()
    flat_df = raw_df.select(
        "fetched_at",
        "api_url",
        "ingested_at",
        *[F.col(f"data.{f}").alias(f) for f in data_sub_fields],
    )

# ── Add Hive-style partition columns ──────────────────────────────────────────
flat_df = (
    flat_df
    .withColumn("year",  F.year(F.col("ingested_at")).cast("string"))
    .withColumn("month", F.lpad(F.month(F.col("ingested_at")).cast("string"), 2, "0"))
    .withColumn("day",   F.lpad(F.dayofmonth(F.col("ingested_at")).cast("string"), 2, "0"))
    .withColumnRenamed("api_url", "source_url")
)

# ── Write Parquet, dynamic partition overwrite ────────────────────────────────
# Dynamic mode: only partitions present in this run are overwritten;
# historical partitions in other year/month/day folders are untouched.
spark.conf.set("spark.sql.sources.partitionOverwriteMode", "dynamic")

flat_df.write \
    .mode("overwrite") \
    .partitionBy("year", "month", "day") \
    .parquet(args["PROCESSED_PATH"])

job.commit()
