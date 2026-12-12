param([Parameter(Mandatory)][string]$ArtifactBucket,
      [Parameter(Mandatory)][string]$ComputeStack,
      [Parameter(Mandatory)][string]$ExecutionRoleArn)
$ErrorActionPreference = 'Stop'
function Invoke-Aws {
    & aws --region us-east-1 --no-cli-pager @args
    if ($LASTEXITCODE -ne 0) { throw "AWS CLI falló (código $LASTEXITCODE)." }
}
$archive = & "$PSScriptRoot/empaquetar-api.ps1"
$key = 'releases/' + (Get-FileHash $archive -Algorithm SHA256).Hash.ToLowerInvariant() + '.zip'
$existing = Invoke-Aws cloudformation describe-stacks --stack-name $ComputeStack --query 'Stacks[0].Parameters' --output json | ConvertFrom-Json
if (($existing | Where-Object ParameterKey -eq 'ArtifactBucket').ParameterValue -ne $ArtifactBucket) {
    throw 'El bucket de artefactos no coincide con el stack de cómputo.'
}
Invoke-Aws s3 cp $archive "s3://$ArtifactBucket/$key"
$overrides = @($existing | ForEach-Object {
    if ($_.ParameterKey -eq 'ArtifactKey') { "ParameterKey=ArtifactKey,ParameterValue=$key" }
    else { "ParameterKey=$($_.ParameterKey),UsePreviousValue=true" }
})
if (($existing | Where-Object ParameterKey -eq 'ArtifactKey').ParameterValue -eq $key) {
    'El stack ya usa ese artefacto.'
    return
}
Invoke-Aws cloudformation update-stack --stack-name $ComputeStack --use-previous-template --capabilities CAPABILITY_IAM --role-arn $ExecutionRoleArn --parameters @overrides
Invoke-Aws cloudformation wait stack-update-complete --stack-name $ComputeStack
