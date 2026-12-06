param([Parameter(Mandatory=$true)][string]$Name)
$Name=$Name.Trim().ToLowerInvariant()
if($Name.Length -gt 253 -or $Name -notmatch '^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+ahi$'){throw 'Invalid AHI address'}
Start-Process ('https://ahi-network.mahquantum-c4c.workers.dev/open?name='+[uri]::EscapeDataString($Name))
