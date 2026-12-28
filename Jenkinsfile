// Etapas depois do Checkout usam catchError: uma falha deixa a execução vermelha,
// mas as outras verificações e o relatório ainda rodam.
pipeline {
  agent any

  options {
    skipDefaultCheckout()
    timestamps()
    timeout(time: 60, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '15'))
  }

  stages {
    stage('Checkout') {
      steps {
        deleteDir()
        script { env.GIT_COMMIT = checkout(scm).GIT_COMMIT }
        sh 'mkdir -p relatorios && git log -1 --format="Commit %h: %s"'
      }
    }

    stage('Build') {
      steps {
        catchError(stageResult: 'FAILURE') {
          sh 'bash scripts/build.sh'
        }
      }
    }

    stage('Testes') {
      steps {
        catchError(stageResult: 'FAILURE') {
          sh '''
            node --test \
              --test-reporter=spec --test-reporter-destination=stdout \
              --test-reporter=junit --test-reporter-destination=relatorios/testes.xml \
              testes/*.test.mjs
          '''
        }
      }
      post {
        always { junit allowEmptyResults: true, testResults: 'relatorios/testes.xml' }
      }
    }

    stage('Security Scan') {
      stages {
        stage('SAST (Semgrep)') {
          steps {
            catchError(stageResult: 'FAILURE') { sh 'bash scripts/sast.sh' }
          }
        }
        stage('SCA (Trivy)') {
          steps {
            catchError(stageResult: 'FAILURE') { sh 'bash scripts/sca.sh' }
          }
        }
        stage('DAST (ZAP)') {
          steps {
            catchError(stageResult: 'FAILURE') { sh 'bash scripts/dast.sh basico' }
          }
        }
      }
    }

    stage('Relatório') {
      steps {
        sh 'node scripts/relatorio.mjs'
      }
      post {
        always { archiveArtifacts artifacts: 'relatorios/**', allowEmptyArchive: true }
      }
    }
  }
}
