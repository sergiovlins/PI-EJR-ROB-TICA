variable "team_id" {
  description = "ID do time na Vercel. Deixe nulo para conta pessoal."
  type        = string
  default     = null
}

variable "nome_projeto" {
  description = "Nome do projeto na Vercel."
  type        = string
  default     = "ejr-jornada-maker"
}

variable "dominio" {
  description = "Domínio próprio usado pelas escolas. Deixe nulo enquanto não houver."
  type        = string
  default     = null
}
