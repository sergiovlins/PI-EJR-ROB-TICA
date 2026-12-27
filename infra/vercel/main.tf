# Um projeto na Vercel atende aos dois ambientes:
# homologação usa Preview e produção usa Production.
# Se a EJR já tiver o projeto, importe-o em vez de criar outro (veja o README).
resource "vercel_project" "jogo" {
  name             = var.nome_projeto
  output_directory = "EJR GAME - Dist"

  # Homologação fechada ao público.
  vercel_authentication = {
    deployment_type = "standard_protection_new"
  }

  lifecycle {
    prevent_destroy = true
  }
}

resource "vercel_project_domain" "producao" {
  count      = var.dominio == null ? 0 : 1
  project_id = vercel_project.jogo.id
  domain     = var.dominio
}
