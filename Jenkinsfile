pipeline {
  agent any

  options {
    timestamps()
    buildDiscarder(logRotator(numToKeepStr: '30', artifactNumToKeepStr: '20'))
    disableConcurrentBuilds()
  }

  triggers {
    pollSCM('H/1 * * * *')
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
        sh 'git log -1 --pretty=format:"Commit %h by %an on %ad%nSubject: %s" --date=short'
      }
    }

    stage('Install and Test') {
      steps {
        sh 'npm ci'
        sh 'npm test'
      }
    }

    stage('Generate Coverage') {
      steps {
        sh 'npm run coverage'
      }
      post {
        always {
          archiveArtifacts artifacts: 'coverage/lcov.info', allowEmptyArchive: true
        }
      }
    }

    stage('SonarQube Analysis') {
      when { beforeAgent true; branch 'main' }
      steps {
        withSonarQubeEnv('sonarqube') {
          sh 'sonar-scanner -Dsonar.qualitygate.wait=false'
        }
      }
    }

    stage('Quality Gate') {
      when { beforeAgent true; branch 'main' }
      steps {
        timeout(time: 5, unit: 'MINUTES') {
          waitForQualityGate abortPipeline: true
        }
      }
    }

    stage('Build') {
      when { beforeAgent true; anyOf { branch 'main'; branch 'develop' } }
      steps {
        sh 'npm run build'
      }
    }

    stage('Archive Artifact') {
      when { beforeAgent true; branch 'main' }
      steps {
        sh '''
          set -e
          tar -czf "react-app-${BUILD_NUMBER}.tar.gz" dist nginx.conf Dockerfile
          ls -lh "react-app-${BUILD_NUMBER}.tar.gz"
        '''
        archiveArtifacts artifacts: 'react-app-*.tar.gz', fingerprint: true
      }
    }
  }

  post {
    success {
      echo "Pipeline passed for ${env.BRANCH_NAME} build ${env.BUILD_NUMBER}."
    }
    failure {
      echo "Pipeline stopped for ${env.BRANCH_NAME} build ${env.BUILD_NUMBER}. See the failing stage."
    }
  }
}
