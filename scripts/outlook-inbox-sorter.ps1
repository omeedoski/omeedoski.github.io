<#
.SYNOPSIS
    Automated Classic Outlook Inbox Organizer & Oracle Job Deduplicator
.DESCRIPTION
    Sorts incoming automotive service center emails into a numbered, emoji-prefixed
    folder hierarchy and archives duplicate Oracle notifications by Job/Operation ID.
    Sanitized public demo — replace placeholder folder/domain values before running.
.AUTHOR
    Omeed Amer Ismael (https://omeedoski.github.io)
#>

$ErrorActionPreference = "Stop"

# Initialize Classic Outlook COM object
$outlook   = New-Object -ComObject Outlook.Application
$namespace = $outlook.GetNamespace("MAPI")
$inbox     = $namespace.GetDefaultFolder(6) # 6 = olFolderInbox

# Target folder hierarchy
$folders = @{
    Oracle       = "1. 🔴 Oracle"
    ActionReq    = "2. ⚡ Action Required"
    SentReports  = "3. ✅ Sent Reports"
    Warranty     = "4. 🛠️ Warranty & Technical"
    LowPriority  = "5. 📥 Low Priority / Approved"
    PartsVOR     = "6. 📦 Parts & VOR"
    HRPeople     = "7. 👥 HR & People"
    Training     = "8. 🎓 Online Trainings"
    Archive      = "9. 🗄️ Archive (60+ Days)"
}

function Get-OrCreateSubFolder {
    param(
        [Parameter(Mandatory)]$ParentFolder,
        [Parameter(Mandatory)][string]$Name
    )
    try {
        return $ParentFolder.Folders.Item($Name)
    } catch {
        return $ParentFolder.Folders.Add($Name)
    }
}

# Ensure all target folders exist under Inbox
$folderRefs = @{}
foreach ($key in $folders.Keys) {
    $folderRefs[$key] = Get-OrCreateSubFolder -ParentFolder $inbox -Name $folders[$key]
}

# Track seen Oracle Job + Operation pairs for deduplication
$seenJobs = @{}
$movedCount = 0
$items = $inbox.Items
$items.Sort("[ReceivedTime]", $true)

# Iterate backwards when moving items from an Outlook collection
for ($i = $items.Count; $i -ge 1; $i--) {
    $item = $items.Item($i)
    if ($item.MessageClass -ne "IPM.Note") { continue }

    $subject = [string]$item.Subject
    $body    = [string]$item.Body
    $ageDays = ((Get-Date) - $item.ReceivedTime).Days

    # 1. Archive old items (60+ days)
    if ($ageDays -ge 60) {
        $item.Move($folderRefs["Archive"]) | Out-Null
        $movedCount++
        continue
    }

    # 2. Oracle Job Number matching & deduplication (example pattern: JOB-2026-000123)
    if ($subject -match "(JOB-\d{4}-\d+)") {
        $jobId = $matches[1]
        $opId  = if ($body -match "Operation[:\s]+(\d+)") { $matches[1] } else { "GEN" }
        $key   = "$jobId|$opId"

        if ($seenJobs.ContainsKey($key)) {
            $item.Move($folderRefs["LowPriority"]) | Out-Null
        } else {
            $seenJobs[$key] = $true
            $item.Move($folderRefs["Oracle"]) | Out-Null
        }
        $movedCount++
        continue
    }

    # 3. Rule-based routing
    switch -Regex ($subject) {
        "(?i)warranty|claim|foton|jac|dtc|recall" {
            $item.Move($folderRefs["Warranty"]) | Out-Null; $movedCount++
        }
        "(?i)vor|spare\s*part|backorder|shipment" {
            $item.Move($folderRefs["PartsVOR"]) | Out-Null; $movedCount++
        }
        "(?i)training|certificate|academy|course" {
            $item.Move($folderRefs["Training"]) | Out-Null; $movedCount++
        }
        "(?i)hr|payroll|leave|attendance" {
            $item.Move($folderRefs["HRPeople"]) | Out-Null; $movedCount++
        }
        "(?i)action required|urgent|escalation" {
            $item.Move($folderRefs["ActionReq"]) | Out-Null; $movedCount++
        }
        "(?i)approved|appointment report" {
            $item.Move($folderRefs["LowPriority"]) | Out-Null; $movedCount++
        }
    }
}

Write-Host "Completed. Moved $movedCount email(s)." -ForegroundColor Green
