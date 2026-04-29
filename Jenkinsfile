pipeline {
    agent any

    environment {
        AWS_REGION       = 'us-east-2'
        CLUSTER_NAME     = 'dev-medium-eks-cluster'
        AWS_CREDENTIALS  = 'aws-credentials'
        K8S_NAMESPACE    = 'app'
        APP_NAME         = 'sample-app'
    }

    parameters {
        choice(
            name: 'ACTION',
            choices: ['plan', 'apply', 'destroy'],
            description: 'Terraform action to perform'
        )
        choice(
            name: 'WORKSPACE',
            choices: ['all', 'vpc-ec2', 'eks', 'data-pipeline'],
            description: 'Infrastructure workspace to target'
        )
        booleanParam(
            name: 'DEPLOY_APP',
            defaultValue: true,
            description: 'Deploy Kubernetes application after infrastructure setup'
        )
        string(
            name: 'APP_IMAGE',
            defaultValue: 'nginx:1.25',
            description: 'Docker image for the application'
        )
        string(
            name: 'APP_REPLICAS',
            defaultValue: '2',
            description: 'Number of application pod replicas'
        )
    }

    stages {

        // ─────────────────────────────────────────────
        // Stage 1 – Source Checkout
        // ─────────────────────────────────────────────
        stage('Checkout') {
            steps {
                checkout scm
                echo "Branch: ${env.GIT_BRANCH} | Commit: ${env.GIT_COMMIT?.take(8)}"
            }
        }

        // ─────────────────────────────────────────────
        // Stage 2 – Validate Required Tools
        // ─────────────────────────────────────────────
        stage('Validate Tools') {
            steps {
                sh '''
                    echo "=== Terraform ===" && terraform version
                    echo "=== AWS CLI ===" && aws --version
                    echo "=== kubectl ===" && kubectl version --client --short 2>/dev/null || kubectl version --client
                '''
            }
        }

        // ─────────────────────────────────────────────
        // Stage 3 – Terraform: VPC & EC2
        // ─────────────────────────────────────────────
        stage('VPC / EC2 – Init') {
            when { expression { params.WORKSPACE in ['vpc-ec2', 'all'] } }
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    dir('vpc-ec2') {
                        sh 'terraform init -reconfigure -input=false'
                    }
                }
            }
        }

        stage('VPC / EC2 – Plan') {
            when { expression { params.WORKSPACE in ['vpc-ec2', 'all'] } }
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    dir('vpc-ec2') {
                        sh '''
                            terraform plan \
                                -var-file=variables.tfvars \
                                -out=vpc-ec2.tfplan \
                                -input=false
                            terraform show -no-color vpc-ec2.tfplan > vpc-ec2-plan.txt
                        '''
                        archiveArtifacts artifacts: 'vpc-ec2-plan.txt', allowEmptyArchive: true
                    }
                }
            }
        }

        stage('VPC / EC2 – Apply') {
            when {
                allOf {
                    expression { params.WORKSPACE in ['vpc-ec2', 'all'] }
                    expression { params.ACTION == 'apply' }
                }
            }
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    dir('vpc-ec2') {
                        sh 'terraform apply -auto-approve -input=false vpc-ec2.tfplan'
                    }
                }
            }
        }

        stage('VPC / EC2 – Destroy') {
            when {
                allOf {
                    expression { params.WORKSPACE in ['vpc-ec2', 'all'] }
                    expression { params.ACTION == 'destroy' }
                }
            }
            steps {
                input message: 'Confirm: destroy VPC / EC2 resources?', ok: 'Destroy'
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    dir('vpc-ec2') {
                        sh 'terraform destroy -var-file=variables.tfvars -auto-approve -input=false'
                    }
                }
            }
        }

        // ─────────────────────────────────────────────
        // Stage 4 – Terraform: EKS Cluster
        // ─────────────────────────────────────────────
        stage('EKS – Init') {
            when { expression { params.WORKSPACE in ['eks', 'all'] } }
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    dir('eks') {
                        sh 'terraform init -reconfigure -input=false'
                    }
                }
            }
        }

        stage('EKS – Plan') {
            when { expression { params.WORKSPACE in ['eks', 'all'] } }
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    dir('eks') {
                        sh '''
                            terraform plan \
                                -var-file=../variables.tfvars \
                                -out=eks.tfplan \
                                -input=false
                            terraform show -no-color eks.tfplan > eks-plan.txt
                        '''
                        archiveArtifacts artifacts: 'eks-plan.txt', allowEmptyArchive: true
                    }
                }
            }
        }

        stage('EKS – Apply') {
            when {
                allOf {
                    expression { params.WORKSPACE in ['eks', 'all'] }
                    expression { params.ACTION == 'apply' }
                }
            }
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    dir('eks') {
                        sh 'terraform apply -auto-approve -input=false eks.tfplan'
                    }
                }
            }
        }

        stage('EKS – Destroy') {
            when {
                allOf {
                    expression { params.WORKSPACE in ['eks', 'all'] }
                    expression { params.ACTION == 'destroy' }
                }
            }
            steps {
                input message: 'Confirm: destroy EKS cluster and all addons?', ok: 'Destroy'
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    dir('eks') {
                        sh 'terraform destroy -var-file=../variables.tfvars -auto-approve -input=false'
                    }
                }
            }
        }

        // ─────────────────────────────────────────────
        // Stage 5 – Configure kubectl
        // ─────────────────────────────────────────────
        stage('Configure kubectl') {
            when {
                allOf {
                    expression { params.ACTION == 'apply' }
                    expression { params.WORKSPACE in ['eks', 'all'] }
                }
            }
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    sh """
                        aws eks update-kubeconfig \
                            --name ${CLUSTER_NAME} \
                            --region ${AWS_REGION}
                        kubectl cluster-info
                        kubectl get nodes -o wide
                    """
                }
            }
        }

        // ─────────────────────────────────────────────
        // Stage 6 – Kubernetes: Deploy Application
        // ─────────────────────────────────────────────
        stage('K8s – Namespace') {
            when {
                allOf {
                    expression { params.ACTION == 'apply' }
                    expression { params.DEPLOY_APP }
                }
            }
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    sh 'kubectl apply -f kubernetes/namespace.yaml'
                }
            }
        }

        stage('K8s – Deploy') {
            when {
                allOf {
                    expression { params.ACTION == 'apply' }
                    expression { params.DEPLOY_APP }
                }
            }
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    sh """
                        export APP_IMAGE='${params.APP_IMAGE}'
                        export APP_REPLICAS='${params.APP_REPLICAS}'
                        export APP_NAME='${env.APP_NAME}'
                        export K8S_NAMESPACE='${env.K8S_NAMESPACE}'

                        envsubst < kubernetes/deployment.yaml | kubectl apply -f -
                        kubectl apply -f kubernetes/service.yaml
                        kubectl apply -f kubernetes/ingress.yaml
                    """
                }
            }
        }

        stage('K8s – Verify') {
            when {
                allOf {
                    expression { params.ACTION == 'apply' }
                    expression { params.DEPLOY_APP }
                }
            }
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    sh """
                        kubectl rollout status deployment/${env.APP_NAME} \
                            -n ${env.K8S_NAMESPACE} \
                            --timeout=300s
                        echo "=== Pods ==="
                        kubectl get pods -n ${env.K8S_NAMESPACE} -o wide
                        echo "=== Services ==="
                        kubectl get svc -n ${env.K8S_NAMESPACE}
                        echo "=== Ingress ==="
                        kubectl get ingress -n ${env.K8S_NAMESPACE}
                    """
                }
            }
        }

        // ─────────────────────────────────────────────
        // Stage 7 – Terraform: Data Pipeline
        // ─────────────────────────────────────────────
        stage('Data Pipeline – Init') {
            when { expression { params.WORKSPACE in ['data-pipeline', 'all'] } }
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    dir('data-pipeline/terraform') {
                        sh 'terraform init -reconfigure -input=false'
                    }
                }
            }
        }

        stage('Data Pipeline – Plan') {
            when { expression { params.WORKSPACE in ['data-pipeline', 'all'] } }
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    dir('data-pipeline/terraform') {
                        sh '''
                            terraform plan \
                                -var-file=variables.tfvars \
                                -out=data-pipeline.tfplan \
                                -input=false
                            terraform show -no-color data-pipeline.tfplan > data-pipeline-plan.txt
                        '''
                        archiveArtifacts artifacts: 'data-pipeline-plan.txt', allowEmptyArchive: true
                    }
                }
            }
        }

        stage('Data Pipeline – Apply') {
            when {
                allOf {
                    expression { params.WORKSPACE in ['data-pipeline', 'all'] }
                    expression { params.ACTION == 'apply' }
                }
            }
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    dir('data-pipeline/terraform') {
                        sh 'terraform apply -auto-approve -input=false data-pipeline.tfplan'
                    }
                }
            }
        }

        stage('Data Pipeline – Destroy') {
            when {
                allOf {
                    expression { params.WORKSPACE in ['data-pipeline', 'all'] }
                    expression { params.ACTION == 'destroy' }
                }
            }
            steps {
                input message: 'Confirm: destroy data pipeline resources (S3, Lambda, Glue)?', ok: 'Destroy'
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    dir('data-pipeline/terraform') {
                        sh 'terraform destroy -var-file=variables.tfvars -auto-approve -input=false'
                    }
                }
            }
        }

        // ─────────────────────────────────────────────
        // Stage 8 – Kubernetes: Teardown (destroy path)
        // ─────────────────────────────────────────────
        stage('K8s – Teardown') {
            when {
                allOf {
                    expression { params.ACTION == 'destroy' }
                    expression { params.DEPLOY_APP }
                }
            }
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: env.AWS_CREDENTIALS
                ]]) {
                    sh """
                        kubectl delete -f kubernetes/ingress.yaml --ignore-not-found
                        kubectl delete -f kubernetes/service.yaml --ignore-not-found
                        kubectl delete deployment/${env.APP_NAME} -n ${env.K8S_NAMESPACE} --ignore-not-found
                        kubectl delete -f kubernetes/namespace.yaml --ignore-not-found
                    """
                }
            }
        }
    }

    // ─────────────────────────────────────────────────
    // Post Actions
    // ─────────────────────────────────────────────────
    post {
        success {
            echo "Pipeline finished successfully. Action: ${params.ACTION} | Workspace: ${params.WORKSPACE}"
        }
        failure {
            echo "Pipeline failed. Check the stage logs above for details."
        }
        always {
            cleanWs()
        }
    }
}
