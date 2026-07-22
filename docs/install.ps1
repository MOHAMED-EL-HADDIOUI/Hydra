# The Hydra Windows installer lives at https://hydra.netlify.app/install.ps1
# This shim keeps old `iwr ... github.io ... | iex` one-liners working.
$ErrorActionPreference = 'Stop'
Invoke-Expression (Invoke-RestMethod -UseBasicParsing https://hydra.netlify.app/install.ps1)
