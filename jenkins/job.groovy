// Cria ou atualiza o job a cada início do Jenkins.
// Não fica no casc.yaml porque ali rodaria antes de o Jenkins carregar os jobs salvos,
// e um reinício deixaria duas cópias do job em memória.
import javaposse.jobdsl.dsl.DslScriptLoader
import javaposse.jobdsl.plugin.JenkinsJobManagement

def job = '''
multibranchPipelineJob('pi-ejr-robotica') {
  displayName('PI EJR Robótica')
  description('Executa o Jenkinsfile de cada branch do repositório do PI.')
  branchSources {
    git {
      id('pi-ejr-robotica')
      remote(REPOSITORIO)
      includes('main develop feature/* release/* hotfix/*')
    }
  }
  triggers {
    periodicFolderTrigger { interval('15m') }
  }
}
'''
def parametros = [REPOSITORIO: System.getenv('REPOSITORIO')]
new DslScriptLoader(new JenkinsJobManagement(System.out, parametros, new File('.'))).runScript(job)
