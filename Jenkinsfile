pipeline {
    tools {
        nodejs "node20"
    }

    agent any

    environment {
        BASTION_USER = 'ubuntu'
        PRIVATE_USER = 'jsqa'
        DEST_DIR = '/home/jsqa/mukafa-frontend/dist' 
        PRIVATE_IP = '10.0.2.38'
        BASTION_IP = '51.112.38.2'
        SSH_CREDENTIALS_ID = 'jenkins-ssh'
    }

    stages {
        stage('Install Dependencies') {
            steps {
                sh 'npm install'
            }
        }

        stage('Build') {
            steps {
                sh 'npm run build'
            }
        }

        stage('Deploy to Private EC2 via Bastion') {
            steps {
                sshagent([SSH_CREDENTIALS_ID]) {
                    sh '''
                    rsync -avh --delete \
                        -e "ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o ProxyCommand='ssh -W %h:%p ${BASTION_USER}@${BASTION_IP}'" \
                        dist/ ${PRIVATE_USER}@${PRIVATE_IP}:${DEST_DIR}/
                    '''
                }
            }
        }
    }
}