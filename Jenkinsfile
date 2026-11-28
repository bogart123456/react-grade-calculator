pipeline {
  agent any

  options {
    timestamps()
    buildDiscarder(logRotator(numToKeepStr: '30', artifactNumToKeepStr: '20'))
    disableConcurrentBuilds()
  }

  triggers {
    pollSCM('* * * * *')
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
          archiveArtifacts artifacts: 'coverage/lcov.info'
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
        withSonarQubeEnv('sonarqube') {
          sh '''
            set -euo pipefail
            TASK_ID=$(sed -n 's/^ceTaskId=//p' .scannerwork/report-task.txt)
            echo "Analysis task: $TASK_ID"

            TASK_STATUS=PENDING
            for attempt in $(seq 1 60); do
              TASK_STATUS=$(curl -fsS -u "$SONAR_AUTH_TOKEN:" "$SONAR_HOST_URL/api/ce/task?id=$TASK_ID" | jq -r '.task.status')
              echo "attempt $attempt: analysis is $TASK_STATUS"
              if [ "$TASK_STATUS" = "SUCCESS" ]; then
                break
              fi
              if [ "$TASK_STATUS" = "FAILED" ] || [ "$TASK_STATUS" = "CANCELED" ]; then
                echo "SonarQube analysis did not complete: $TASK_STATUS"
                exit 1
              fi
              sleep 5
            done

            if [ "$TASK_STATUS" != "SUCCESS" ]; then
              echo "SonarQube analysis did not finish in time: $TASK_STATUS"
              exit 1
            fi

            curl -fsS -u "$SONAR_AUTH_TOKEN:" "$SONAR_HOST_URL/api/qualitygates/project_status?projectKey=react-grade-calculator" -o gate.json
            cat gate.json
            jq -r '.projectStatus.conditions[] | "condition: \\(.status) | \\(.metricKey) | actual \\(.actualValue) | threshold \\(.errorThreshold)"' gate.json

            GATE_STATUS=$(jq -r '.projectStatus.status' gate.json)
            if [ "$GATE_STATUS" != "OK" ]; then
              echo "QUALITY GATE FAILED: $GATE_STATUS"
              exit 1
            fi
            echo "QUALITY GATE PASSED: $GATE_STATUS"
          '''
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
          rm -f react-app-*.tar.gz
          tar -czf "react-app-${BUILD_NUMBER}.tar.gz" dist nginx.conf Dockerfile
          ls -lh "react-app-${BUILD_NUMBER}.tar.gz"
        '''
        archiveArtifacts artifacts: "react-app-${BUILD_NUMBER}.tar.gz", fingerprint: true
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
