variable "job_name" {
  type = string
}

variable "env" {
  type = string
}

variable "version_tag" {
  type = string
}

variable "servicename" {
  type = string
}

variable "instances" {
  type = number
}

variable "sflx_env" {
  type = string
}

job "service-template" {
  id = join("-", [var.job_name, var.env])
  name = join("-", [var.job_name, var.env])
  namespace = var.sflx_env
  region    = "eu-central-1"
  datacenters = ["eu-central-1a", "eu-central-1b", "eu-central-1c"]
  type      = "service"

  meta {
    version = "2"
  }

  vault {
    policies = ["sre"]
    change_mode   = "signal"
    change_signal = "SIGUSR1"
  }

  update {
    stagger          = "20s"
    max_parallel     = 1
    min_healthy_time = "60s"
  }

  group "service" {

    network {
      port "better-auth" { to = 3000 }
    }

    count = 1

    meta {
      env = var.env
    }

    task "better-auth" {
      driver = "docker"

      env {
        job_name = var.job_name
        env      = var.env
      }

      service {
        name = join("-", [var.job_name, var.env])
        port     = "better-auth"
        provider = "nomad"

        tags = [
          "traefik_nomad.enable=true",
          "traefik_nomad.http.routers.$${job_name}-$${env}.rule=Host(`$${job_name}.$${env}.schuett.tech`)",
        ]

        check {
          type     = "http"
          path     = "/health"
          name     = "http"
          interval = "30s"
          timeout  = "2s"
        }
      }

      config {
        image = join("", ["ghcr.io/schuettflix/", var.servicename, ":", var.version_tag])
        ports = ["better-auth"]
        force_pull = true
      }

      template {
        data        = <<-EOH
          {{ $path := printf "services/better-auth/%s/config" (env "NOMAD_META_env") }} {{ with secret $path }}
          {{range $key, $value := .Data.data}}
          {{$key}}='{{$value}}'{{end}}
          {{end}}

          {{ $path := printf "services/better-auth/%s/database" (env "NOMAD_META_env") }} {{ with secret $path }}
            DATABASE_URL=postgresql://{{ .Data.data.USERNAME | urlquery }}:{{ .Data.data.PASSWORD | urlquery }}@{{ .Data.data.ENDPOINT | urlquery }}:5432/{{ .Data.data.SCHEMA | urlquery }}
          {{end}}
        EOH
        destination = "secrets/config"
        env         = true
      }

      resources {
        cpu    = 10
        memory = 512
      }
    }
  }
}
