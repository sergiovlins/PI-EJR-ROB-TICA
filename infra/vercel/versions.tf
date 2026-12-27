terraform {
  required_version = ">= 1.12"

  required_providers {
    vercel = {
      source  = "vercel/vercel"
      version = "~> 5.34"
    }
  }

  # O state remoto e cifrado ainda precisa ser escolhido com a EJR.
  # Não rode "apply" antes disso: o state local não é compartilhado nem cifrado.
}

# Lê o token da variável de ambiente VERCEL_API_TOKEN.
provider "vercel" {
  team = var.team_id
}
