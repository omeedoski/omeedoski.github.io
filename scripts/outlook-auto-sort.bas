Attribute VB_Name = "OutlookAutoSortDemo"
'==============================================================================
' Module: OutlookAutoSortDemo
' Purpose: Auto-routes incoming automotive service center emails and moves
'          completed, flagged replies into "3. ✅ Sent Reports".
' Note: Sanitized public demo for GitHub portfolio (no personal data).
' Author: Omeed Amer Ismael (https://omeedoski.github.io)
'==============================================================================

Option Explicit

Public Sub MoveCompletedFlaggedReplies()
    Dim ns As Outlook.NameSpace
    Dim inbox As Outlook.MAPIFolder
    Dim targetFolder As Outlook.MAPIFolder
    Dim itm As Object
    Dim mail As Outlook.MailItem
    Dim i As Long
    Dim movedCount As Long

    Set ns = Application.GetNamespace("MAPI")
    Set inbox = ns.GetDefaultFolder(olFolderInbox)
    Set targetFolder = GetOrCreateFolder(inbox, "3. Sent Reports")

    ' Loop backwards because moving items changes the collection index
    For i = inbox.Items.Count To 1 Step -1
        Set itm = inbox.Items.Item(i)
        If TypeOf itm Is Outlook.MailItem Then
            Set mail = itm

            ' Only move items that are flagged as completed AND have been replied to
            If mail.FlagStatus = olFlagComplete And HasBeenRepliedTo(mail) Then
                mail.Move targetFolder
                movedCount = movedCount + 1
            End If
        End If
    Next i

    MsgBox "Moved " & movedCount & " completed & replied email(s).", vbInformation, "Auto-Sort Complete"
End Sub

Private Function HasBeenRepliedTo(ByVal mail As Outlook.MailItem) As Boolean
    Dim propAcc As Outlook.PropertyAccessor
    Dim lastVerb As Variant

    On Error GoTo ErrHandler
    ' PR_LAST_VERB_EXECUTED: 102 = Replied to Sender, 103 = Replied to All
    Set propAcc = mail.PropertyAccessor
    lastVerb = propAcc.GetProperty("http://schemas.microsoft.com/mapi/proptag/0x10810003")
    HasBeenRepliedTo = (lastVerb = 102 Or lastVerb = 103)
    Exit Function

ErrHandler:
    HasBeenRepliedTo = False
End Function

Private Function GetOrCreateFolder(ByVal parentFolder As Outlook.MAPIFolder, ByVal folderName As String) As Outlook.MAPIFolder
    On Error Resume Next
    Set GetOrCreateFolder = parentFolder.Folders.Item(folderName)
    On Error GoTo 0

    If GetOrCreateFolder Is Nothing Then
        Set GetOrCreateFolder = parentFolder.Folders.Add(folderName)
    End If
End Function
