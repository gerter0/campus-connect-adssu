Option Strict Off
Option Explicit On

Imports System
Imports System.Collections.Generic
Imports System.Drawing
Imports System.Linq
Imports System.Text
Imports System.Windows.Forms

    Public Class MainForm
        Inherits Form

        Private ReadOnly _store As CampusStore
        Private _currentUser As UserProfile
        Public Property LogoutRequested As Boolean = False

        Private _lblHeaderUser As Label
        Private _lblStatus As Label
        Private _tabs As TabControl

        ' Events Tab
        Private _txtEventSearch As TextBox
        Private _cmbEventCat As ComboBox
        Private _cmbEventStatus As ComboBox
        Private _lvEvents As ListView
        Private _txtEventDetails As TextBox
        Private _btnJoinCancel As Button
        Private _btnNewEvent As Button
        Private _btnEditEvent As Button
        Private _btnDeleteEvent As Button
        Private _btnOpenRoster As Button
        Private _displayedEvents As New List(Of EventItem)()

        ' Attendance Tab
        Private _grpStudentCheckIn As GroupBox
        Private _cmbCheckInEvent As ComboBox
        Private _txtCheckInCode As TextBox
        Private _lvMyRegistrations As ListView
        Private _grpOrgRoster As GroupBox
        Private _cmbOrgEvent As ComboBox
        Private _cmbJoinedStudent As ComboBox
        Private _cmbAttStatus As ComboBox
        Private _btnUpdateAtt As Button
        Private _btnMarkPresent As Button
        Private _btnMarkLate As Button
        Private _btnMarkAbsent As Button
        Private _lvRoster As ListView
        Private _lblRosterStats As Label

        ' History Tab
        Private _lblHistStats As Label
        Private _lvPastEvents As ListView
        Private _cmbHistFilter As ComboBox
        Private _lvHistoryLogs As ListView

        ' Alerts Tab
        Private _lblAlertsCount As Label
        Private _lvAlerts As ListView

        ' Profile Tab
        Private _txtProfName As TextBox
        Private _txtProfEmail As TextBox
        Private _txtProfPhone As TextBox
        Private _txtProfDept As TextBox
        Private _txtProfCourse As TextBox
        Private _txtProfYear As TextBox
        Private _txtProfBio As TextBox
        Private _chkInterests As New Dictionary(Of String, CheckBox)()
        Private _cmbPrefLead As ComboBox
        Private _chkPrefPush As CheckBox
        Private _chkPrefSchedule As CheckBox
        Private _chkPrefEmail As CheckBox

        Public Sub New(store As CampusStore, currentUser As UserProfile)
            _store = store
            _currentUser = currentUser
            InitializeLayout()
            RefreshAll()
        End Sub

        Private Function IsOrganizer() As Boolean
            Return _currentUser IsNot Nothing AndAlso _currentUser.Role = "organizer"
        End Function

        Private Sub InitializeLayout()
            Dim panelLabel As String = If(IsOrganizer(), "Admin Panel", "Student Panel")
            Me.Text = "Campus Connect - ADSSU (" & panelLabel & ")"
            Me.Size = New Size(980, 680)
            Me.MinimumSize = New Size(860, 580)
            Me.StartPosition = FormStartPosition.CenterScreen
            Me.BackColor = Color.White
            Me.Font = New Font("Segoe UI", 9.0F)

            ' Top header panel
            Dim topPanel As New Panel With {
                .Dock = DockStyle.Top,
                .Height = 56,
                .BackColor = Color.WhiteSmoke,
                .Padding = New Padding(14, 8, 14, 8)
            }
            Dim lblApp As New Label With {
                .Text = "Campus Connect - ADSSU (" & panelLabel & ")",
                .Font = New Font("Segoe UI", 12.5F, FontStyle.Bold),
                .Location = New Point(14, 6),
                .AutoSize = True
            }
            _lblHeaderUser = New Label With {
                .Text = "",
                .ForeColor = Color.DimGray,
                .Location = New Point(14, 30),
                .AutoSize = True
            }
            Dim btnLogout As New Button With {
                .Text = "Logout",
                .Size = New Size(90, 30),
                .Location = New Point(860, 12),
                .Anchor = AnchorStyles.Top Or AnchorStyles.Right
            }
            AddHandler btnLogout.Click, Sub(s, e)
                                            LogoutRequested = True
                                            Me.Close()
                                        End Sub
            topPanel.Controls.AddRange(New Control() {lblApp, _lblHeaderUser, btnLogout})

            ' Status bar
            _lblStatus = New Label With {
                .Dock = DockStyle.Bottom,
                .Height = 24,
                .BackColor = Color.WhiteSmoke,
                .TextAlign = ContentAlignment.MiddleLeft,
                .Padding = New Padding(10, 0, 0, 0),
                .Text = "Ready."
            }

            ' Tabs
            _tabs = New TabControl With {
                .Dock = DockStyle.Fill
            }
            AddHandler _tabs.SelectedIndexChanged, Sub(s, e) RefreshAll()
            AddHandler Me.Activated, Sub(s, e) RefreshAll()

            Dim tabEvents As New TabPage("Events") With {.BackColor = Color.White, .Padding = New Padding(10)}
            Dim tabAttendance As New TabPage("Attendance") With {.BackColor = Color.White, .Padding = New Padding(10)}
            Dim tabHistory As New TabPage("History") With {.BackColor = Color.White, .Padding = New Padding(10)}
            Dim tabAlerts As New TabPage("Alerts") With {.BackColor = Color.White, .Padding = New Padding(10)}
            Dim tabProfile As New TabPage("Profile") With {.BackColor = Color.White, .Padding = New Padding(10)}

            BuildEventsTab(tabEvents)
            BuildAttendanceTab(tabAttendance)
            BuildHistoryTab(tabHistory)
            BuildAlertsTab(tabAlerts)
            BuildProfileTab(tabProfile)

            _tabs.TabPages.AddRange(New TabPage() {tabEvents, tabAttendance, tabHistory, tabAlerts, tabProfile})

            Me.Controls.Add(_tabs)
            Me.Controls.Add(topPanel)
            Me.Controls.Add(_lblStatus)
        End Sub

        Private Sub SetStatus(msg As String)
            _lblStatus.Text = msg
        End Sub

        ' ---------------- EVENTS TAB ----------------
        Private Sub BuildEventsTab(tab As TabPage)
            Dim filterBar As New Panel With {.Dock = DockStyle.Top, .Height = 40}
            _txtEventSearch = New TextBox With {.Location = New Point(0, 6), .Size = New Size(320, 26)}
            AddHandler _txtEventSearch.TextChanged, Sub(s, e) LoadEventsList()

            _cmbEventCat = New ComboBox With {.Location = New Point(330, 6), .Size = New Size(140, 26), .DropDownStyle = ComboBoxStyle.DropDownList}
            _cmbEventCat.Items.AddRange(New Object() {"All", "Tech", "Leadership", "Sports", "Academic", "Cultural"})
            _cmbEventCat.SelectedIndex = 0
            AddHandler _cmbEventCat.SelectedIndexChanged, Sub(s, e) LoadEventsList()

            _cmbEventStatus = New ComboBox With {.Location = New Point(480, 6), .Size = New Size(140, 26), .DropDownStyle = ComboBoxStyle.DropDownList}
            _cmbEventStatus.Items.AddRange(New Object() {"all", "ongoing", "upcoming", "completed", "cancelled"})
            _cmbEventStatus.SelectedIndex = 0
            AddHandler _cmbEventStatus.SelectedIndexChanged, Sub(s, e) LoadEventsList()

            _btnNewEvent = New Button With {.Text = "+ New Event", .Location = New Point(635, 5), .Size = New Size(110, 28), .BackColor = Color.FromArgb(34, 34, 34), .ForeColor = Color.White, .FlatStyle = FlatStyle.Flat}
            AddHandler _btnNewEvent.Click, AddressOf OnNewEventClick

            filterBar.Controls.AddRange(New Control() {_txtEventSearch, _cmbEventCat, _cmbEventStatus, _btnNewEvent})

            _lvEvents = New ListView With {
                .Dock = DockStyle.Top,
                .Height = 250,
                .View = View.Details,
                .FullRowSelect = True,
                .HideSelection = False,
                .GridLines = True
            }
            _lvEvents.Columns.Add("Title", 260)
            _lvEvents.Columns.Add("Category", 90)
            _lvEvents.Columns.Add("Status", 90)
            _lvEvents.Columns.Add("Date", 150)
            _lvEvents.Columns.Add("Venue", 190)
            _lvEvents.Columns.Add("Seats", 90)
            _lvEvents.Columns.Add("My Status", 100)
            AddHandler _lvEvents.SelectedIndexChanged, Sub(s, e) UpdateSelectedEventDetails()

            Dim detailPanel As New Panel With {.Dock = DockStyle.Fill, .Padding = New Padding(0, 8, 0, 0)}
            _txtEventDetails = New TextBox With {
                .Dock = DockStyle.Fill,
                .Multiline = True,
                .ReadOnly = True,
                .ScrollBars = ScrollBars.Vertical,
                .BackColor = Color.WhiteSmoke
            }

            Dim btnPanel As New FlowLayoutPanel With {
                .Dock = DockStyle.Right,
                .Width = 200,
                .FlowDirection = FlowDirection.TopDown,
                .Padding = New Padding(8, 8, 0, 0)
            }
            _btnJoinCancel = New Button With {.Text = "Join Event", .Size = New Size(180, 32)}
            _btnEditEvent = New Button With {.Text = "Edit Schedule", .Size = New Size(180, 32)}
            _btnDeleteEvent = New Button With {.Text = "Delete Event", .Size = New Size(180, 32), .ForeColor = Color.Firebrick}
            _btnOpenRoster = New Button With {.Text = "Take Attendance", .Size = New Size(180, 32)}

            AddHandler _btnJoinCancel.Click, AddressOf OnJoinOrCancelClick
            AddHandler _btnEditEvent.Click, AddressOf OnEditEventClick
            AddHandler _btnDeleteEvent.Click, AddressOf OnDeleteEventClick
            AddHandler _btnOpenRoster.Click, AddressOf OnOpenRosterClick

            btnPanel.Controls.AddRange(New Control() {_btnJoinCancel, _btnEditEvent, _btnOpenRoster, _btnDeleteEvent})
            detailPanel.Controls.Add(_txtEventDetails)
            detailPanel.Controls.Add(btnPanel)

            tab.Controls.Add(detailPanel)
            tab.Controls.Add(_lvEvents)
            tab.Controls.Add(filterBar)
        End Sub

        Private Function GetSelectedEvent() As EventItem
            If _lvEvents.SelectedIndices.Count = 0 Then Return Nothing
            Dim idx As Integer = _lvEvents.SelectedIndices(0)
            If idx < 0 OrElse idx >= _displayedEvents.Count Then Return Nothing
            Return _displayedEvents(idx)
        End Function

        Private Sub LoadEventsList()
            Dim cat As String = If(_cmbEventCat.SelectedItem IsNot Nothing, _cmbEventCat.SelectedItem.ToString(), "All")
            Dim st As String = If(_cmbEventStatus.SelectedItem IsNot Nothing, _cmbEventStatus.SelectedItem.ToString(), "all")
            _displayedEvents = _store.ListEvents(cat, st, _txtEventSearch.Text)

            _lvEvents.Items.Clear()
            For Each evt In _displayedEvents
                Dim regCount As Integer = _store.GetRegisteredCount(evt.Id)
                Dim myState As String = ""
                If _store.IsUserRegistered(evt.Id, _currentUser.Id) Then
                    Dim att As String = _store.GetUserAttendanceStatus(evt.Id, _currentUser.Id)
                    myState = If(String.IsNullOrEmpty(att), "Registered", "Attended: " & att.ToUpperInvariant())
                End If
                Dim row As New ListViewItem(evt.Title)
                row.SubItems.Add(evt.Category)
                row.SubItems.Add(evt.Status.ToUpperInvariant())
                row.SubItems.Add(DateTime.Parse(evt.StartTime).ToString("MMM dd, hh:mm tt"))
                row.SubItems.Add(evt.Venue)
                row.SubItems.Add(String.Format("{0}/{1}", regCount, evt.Capacity))
                row.SubItems.Add(myState)
                _lvEvents.Items.Add(row)
            Next
            If _lvEvents.Items.Count > 0 Then _lvEvents.Items(0).Selected = True
            UpdateSelectedEventDetails()
        End Sub

        Private Sub UpdateSelectedEventDetails()
            Dim evt = GetSelectedEvent()
            Dim org As Boolean = IsOrganizer()
            _btnNewEvent.Visible = org
            _btnEditEvent.Visible = org
            _btnDeleteEvent.Visible = org
            _btnOpenRoster.Visible = org
            _btnJoinCancel.Visible = Not org

            If evt Is Nothing Then
                _txtEventDetails.Text = "Select an event above to view its schedule and details."
                _btnJoinCancel.Enabled = False
                _btnEditEvent.Enabled = False
                _btnDeleteEvent.Enabled = False
                _btnOpenRoster.Enabled = False
                Return
            End If

            _btnEditEvent.Enabled = True
            _btnDeleteEvent.Enabled = True
            _btnOpenRoster.Enabled = True

            Dim isReg As Boolean = _store.IsUserRegistered(evt.Id, _currentUser.Id)
            If evt.Status = "cancelled" OrElse evt.Status = "completed" Then
                _btnJoinCancel.Enabled = False
                _btnJoinCancel.Text = evt.Status.ToUpperInvariant()
            Else
                _btnJoinCancel.Enabled = True
                _btnJoinCancel.Text = If(isReg, "Cancel Participation", "Join Event")
            End If

            Dim sb As New StringBuilder()
            sb.AppendLine(evt.Title & "  [" & evt.Category & " | " & evt.Status.ToUpperInvariant() & "]")
            sb.AppendLine("Date: " & DateTime.Parse(evt.StartTime).ToString("MMM dd, yyyy hh:mm tt") & " - " & DateTime.Parse(evt.EndTime).ToString("hh:mm tt"))
            sb.AppendLine("Venue: " & evt.Venue & " | Organizer: " & evt.OrganizerName)
            If org OrElse isReg Then
                sb.AppendLine("Check-In Code: " & evt.CheckInCode)
            End If
            sb.AppendLine()
            sb.AppendLine(evt.Description)
            sb.AppendLine()
            sb.AppendLine("Event Schedule:")
            If evt.Schedule IsNot Nothing AndAlso evt.Schedule.Count > 0 Then
                For Each s In evt.Schedule
                    sb.AppendLine("  - " & s.Time & " : " & s.Activity)
                Next
            Else
                sb.AppendLine("  (No detailed schedule slots posted.)")
            End If
            _txtEventDetails.Text = sb.ToString()
        End Sub

        Private Sub OnJoinOrCancelClick(sender As Object, e As EventArgs)
            Dim evt = GetSelectedEvent()
            If evt Is Nothing Then Return
            Try
                If _store.IsUserRegistered(evt.Id, _currentUser.Id) Then
                    _store.CancelRegistration(evt.Id, _currentUser.Id)
                    SetStatus("Cancelled participation in " & evt.Title)
                Else
                    _store.RegisterForEvent(evt.Id, _currentUser.Id)
                    SetStatus("Joined " & evt.Title)
                End If
                RefreshAll()
            Catch ex As Exception
                MessageBox.Show(ex.Message, "Campus Connect", MessageBoxButtons.OK, MessageBoxIcon.Warning)
            End Try
        End Sub

        Private Sub OnNewEventClick(sender As Object, e As EventArgs)
            Using dlg As New EventFormDialog()
                If dlg.ShowDialog(Me) = DialogResult.OK Then
                    _store.CreateEvent(dlg.ResultEvent, _currentUser)
                    SetStatus("Published event: " & dlg.ResultEvent.Title)
                    RefreshAll()
                End If
            End Using
        End Sub

        Private Sub OnEditEventClick(sender As Object, e As EventArgs)
            Dim evt = GetSelectedEvent()
            If evt Is Nothing Then Return
            Using dlg As New EventFormDialog(evt)
                If dlg.ShowDialog(Me) = DialogResult.OK Then
                    _store.UpdateEvent(dlg.ResultEvent, _currentUser.Id)
                    SetStatus("Updated event schedule: " & dlg.ResultEvent.Title)
                    RefreshAll()
                End If
            End Using
        End Sub

        Private Sub OnDeleteEventClick(sender As Object, e As EventArgs)
            Dim evt = GetSelectedEvent()
            If evt Is Nothing Then Return
            If MessageBox.Show("Delete '" & evt.Title & "'?", "Confirm Delete", MessageBoxButtons.YesNo, MessageBoxIcon.Question) = DialogResult.Yes Then
                _store.DeleteEvent(evt.Id)
                SetStatus("Deleted event: " & evt.Title)
                RefreshAll()
            End If
        End Sub

        Private Sub OnOpenRosterClick(sender As Object, e As EventArgs)
            Dim evt = GetSelectedEvent()
            If evt Is Nothing Then Return
            _tabs.SelectedIndex = 1
            For i As Integer = 0 To _cmbOrgEvent.Items.Count - 1
                Dim item = DirectCast(_cmbOrgEvent.Items(i), EventItem)
                If item.Id = evt.Id Then
                    _cmbOrgEvent.SelectedIndex = i
                    Exit For
                End If
            Next
        End Sub

        ' ---------------- ATTENDANCE TAB ----------------
        Private Sub BuildAttendanceTab(tab As TabPage)
            _lvMyRegistrations = New ListView With {.Dock = DockStyle.Fill, .View = View.Details, .FullRowSelect = True, .GridLines = True}
            _lvMyRegistrations.Columns.Add("Registered Event", 320)
            _lvMyRegistrations.Columns.Add("Status", 100)
            _lvMyRegistrations.Columns.Add("Venue", 240)
            _lvMyRegistrations.Columns.Add("Attendance", 140)

            ' Organizer Roster Group
            _grpOrgRoster = New GroupBox With {.Text = "Organizer Attendance Recording", .Dock = DockStyle.Fill}
            Dim lblOrgEvt As New Label With {.Text = "Select Event:", .Location = New Point(14, 24), .AutoSize = True}
            _cmbOrgEvent = New ComboBox With {.Location = New Point(100, 21), .Size = New Size(360, 26), .DropDownStyle = ComboBoxStyle.DropDownList}
            AddHandler _cmbOrgEvent.SelectedIndexChanged, Sub(s, e) LoadOrganizerRoster()

            _lblRosterStats = New Label With {.Text = "", .Location = New Point(475, 24), .AutoSize = True}

            Dim lblWalkIn As New Label With {.Text = "Joined Student:", .Location = New Point(14, 58), .AutoSize = True}
            _cmbJoinedStudent = New ComboBox With {.Location = New Point(112, 55), .Size = New Size(235, 26), .DropDownStyle = ComboBoxStyle.DropDownList}
            _cmbAttStatus = New ComboBox With {.Location = New Point(355, 55), .Size = New Size(95, 26), .DropDownStyle = ComboBoxStyle.DropDownList}
            _cmbAttStatus.Items.AddRange(New Object() {"present", "late", "absent"})
            _cmbAttStatus.SelectedIndex = 0
            _btnUpdateAtt = New Button With {.Text = "Update Status", .Location = New Point(458, 54), .Size = New Size(110, 28)}
            AddHandler _btnUpdateAtt.Click, AddressOf OnOrgWalkInCheckIn

            _btnMarkPresent = New Button With {.Text = "Mark Present", .Location = New Point(576, 54), .Size = New Size(100, 28)}
            _btnMarkLate = New Button With {.Text = "Mark Late", .Location = New Point(682, 54), .Size = New Size(88, 28)}
            _btnMarkAbsent = New Button With {.Text = "Mark Absent", .Location = New Point(776, 54), .Size = New Size(96, 28)}
            AddHandler _btnMarkPresent.Click, Sub(s, e) MarkSelectedRosterStatus("present")
            AddHandler _btnMarkLate.Click, Sub(s, e) MarkSelectedRosterStatus("late")
            AddHandler _btnMarkAbsent.Click, Sub(s, e) MarkSelectedRosterStatus("absent")

            _lvRoster = New ListView With {
                .Location = New Point(14, 94),
                .Size = New Size(900, 400),
                .Anchor = AnchorStyles.Top Or AnchorStyles.Bottom Or AnchorStyles.Left Or AnchorStyles.Right,
                .View = View.Details,
                .FullRowSelect = True,
                .HideSelection = False,
                .GridLines = True
            }
            _lvRoster.Columns.Add("Student ID", 130)
            _lvRoster.Columns.Add("Full Name", 230)
            _lvRoster.Columns.Add("Course", 230)
            _lvRoster.Columns.Add("Attendance", 120)
            _lvRoster.Columns.Add("Method", 140)

            _grpOrgRoster.Controls.AddRange(New Control() {lblOrgEvt, _cmbOrgEvent, _lblRosterStats, lblWalkIn, _cmbJoinedStudent, _cmbAttStatus, _btnUpdateAtt, _btnMarkPresent, _btnMarkLate, _btnMarkAbsent, _lvRoster})

            tab.Controls.Add(_lvMyRegistrations)
            tab.Controls.Add(_grpOrgRoster)
        End Sub

        Private Sub LoadAttendanceTab()
            Dim org As Boolean = IsOrganizer()
            _lvMyRegistrations.Visible = Not org
            _grpOrgRoster.Visible = org

            If org Then
                Dim prevId As String = If(_cmbOrgEvent.SelectedItem IsNot Nothing, DirectCast(_cmbOrgEvent.SelectedItem, EventItem).Id, "")
                _cmbOrgEvent.Items.Clear()
                For Each evt In _store.ListEvents()
                    _cmbOrgEvent.Items.Add(evt)
                Next
                If _cmbOrgEvent.Items.Count > 0 Then
                    Dim idx As Integer = 0
                    For i As Integer = 0 To _cmbOrgEvent.Items.Count - 1
                        If DirectCast(_cmbOrgEvent.Items(i), EventItem).Id = prevId Then idx = i
                    Next
                    _cmbOrgEvent.SelectedIndex = idx
                End If
                LoadOrganizerRoster()
            Else
                _lvMyRegistrations.Items.Clear()
                For Each evt In _store.ListEvents()
                    If _store.IsUserRegistered(evt.Id, _currentUser.Id) Then
                        Dim att As String = _store.GetUserAttendanceStatus(evt.Id, _currentUser.Id)
                        Dim row As New ListViewItem(evt.Title)
                        row.SubItems.Add(evt.Status.ToUpperInvariant())
                        row.SubItems.Add(evt.Venue)
                        row.SubItems.Add(If(String.IsNullOrEmpty(att), "NOT CHECKED IN", att.ToUpperInvariant()))
                        _lvMyRegistrations.Items.Add(row)
                    End If
                Next
            End If
        End Sub

        Private Sub LoadOrganizerRoster()
            _lvRoster.Items.Clear()
            Dim prevUserId As String = ""
            If _cmbJoinedStudent.SelectedItem IsNot Nothing Then
                Dim sel = _cmbJoinedStudent.SelectedItem.ToString()
                Dim sepIdx = sel.IndexOf(" | ")
                If sepIdx > 0 Then prevUserId = sel.Substring(0, sepIdx)
            End If
            _cmbJoinedStudent.Items.Clear()

            If _cmbOrgEvent.SelectedItem Is Nothing Then
                _lblRosterStats.Text = ""
                Return
            End If
            Dim evt = DirectCast(_cmbOrgEvent.SelectedItem, EventItem)
            Dim roster = _store.GetEventRoster(evt.Id)
            Dim presentCount As Integer = roster.Where(Function(r) r.AttendanceStatus = "present" OrElse r.AttendanceStatus = "late").Count()
            _lblRosterStats.Text = String.Format("Code: {0} | Registered: {1} | Present/Late: {2}", evt.CheckInCode, roster.Count, presentCount)

            Dim restoreIdx As Integer = 0
            For i As Integer = 0 To roster.Count - 1
                Dim r = roster(i)
                Dim item As New ListViewItem(r.StudentId) With {.Tag = r.UserId}
                item.SubItems.Add(r.Name)
                item.SubItems.Add(r.Course)
                item.SubItems.Add(r.AttendanceStatus.ToUpperInvariant())
                item.SubItems.Add(r.Method)
                _lvRoster.Items.Add(item)

                _cmbJoinedStudent.Items.Add(String.Format("{0} | {1} ({2})", r.StudentId, r.Name, r.AttendanceStatus.ToUpperInvariant()))
                If r.StudentId = prevUserId Then restoreIdx = i
            Next
            If _cmbJoinedStudent.Items.Count > 0 Then
                _cmbJoinedStudent.SelectedIndex = restoreIdx
            End If
            Dim canMark As Boolean = (roster.Count > 0 AndAlso evt.Status <> "cancelled")
            _cmbJoinedStudent.Enabled = canMark
            _cmbAttStatus.Enabled = canMark
            _btnUpdateAtt.Enabled = canMark
            _btnMarkPresent.Enabled = canMark
            _btnMarkLate.Enabled = canMark
            _btnMarkAbsent.Enabled = canMark
        End Sub

        Private Sub OnOrgWalkInCheckIn(sender As Object, e As EventArgs)
            If _cmbOrgEvent.SelectedItem Is Nothing Then Return
            If _cmbJoinedStudent.SelectedItem Is Nothing Then
                MessageBox.Show("No joined students in this event yet.", "Attendance", MessageBoxButtons.OK, MessageBoxIcon.Information)
                Return
            End If
            Dim evt = DirectCast(_cmbOrgEvent.SelectedItem, EventItem)
            Dim entry As String = _cmbJoinedStudent.SelectedItem.ToString()
            Dim studentId As String = entry.Split(New String() {" | "}, StringSplitOptions.None)(0).Trim()
            Dim status As String = If(_cmbAttStatus.SelectedItem IsNot Nothing, _cmbAttStatus.SelectedItem.ToString(), "present")
            Try
                _store.RecordAttendance(evt.Id, studentId, status, "Manual Roster", _currentUser.Id)
                SetStatus("Marked " & studentId & " as " & status.ToUpperInvariant() & ".")
                RefreshAll()
            Catch ex As Exception
                MessageBox.Show(ex.Message, "Attendance Update Failed", MessageBoxButtons.OK, MessageBoxIcon.Warning)
            End Try
        End Sub

        Private Sub MarkSelectedRosterStatus(status As String)
            If _cmbOrgEvent.SelectedItem Is Nothing Then Return
            Dim evt = DirectCast(_cmbOrgEvent.SelectedItem, EventItem)
            Dim targetId As String = Nothing
            If _lvRoster.SelectedItems.Count > 0 Then
                targetId = _lvRoster.SelectedItems(0).Tag.ToString()
            ElseIf _cmbJoinedStudent.SelectedItem IsNot Nothing Then
                Dim entry As String = _cmbJoinedStudent.SelectedItem.ToString()
                targetId = entry.Split(New String() {" | "}, StringSplitOptions.None)(0).Trim()
            End If
            If String.IsNullOrEmpty(targetId) Then
                MessageBox.Show("Select a student from the list or roster first.", "Attendance", MessageBoxButtons.OK, MessageBoxIcon.Information)
                Return
            End If
            Try
                _store.RecordAttendance(evt.Id, targetId, status, "Manual Roster", _currentUser.Id)
                SetStatus("Marked attendance as " & status.ToUpperInvariant())
                RefreshAll()
            Catch ex As Exception
                MessageBox.Show(ex.Message, "Error", MessageBoxButtons.OK, MessageBoxIcon.Warning)
            End Try
        End Sub

        ' ---------------- HISTORY TAB ----------------
        Private Sub BuildHistoryTab(tab As TabPage)
            _lblHistStats = New Label With {.Dock = DockStyle.Top, .Height = 34, .Font = New Font("Segoe UI", 10.0F, FontStyle.Bold)}

            Dim lblPast As New Label With {.Text = "Past Events Participation", .Dock = DockStyle.Top, .Height = 24}
            _lvPastEvents = New ListView With {.Dock = DockStyle.Top, .Height = 140, .View = View.Details, .FullRowSelect = True, .GridLines = True}
            _lvPastEvents.Columns.Add("Past Event Summary", 860)

            Dim logHeader As New Panel With {.Dock = DockStyle.Top, .Height = 36}
            Dim lblLogs As New Label With {.Text = "Participation Activity Log", .Location = New Point(0, 10), .AutoSize = True}
            _cmbHistFilter = New ComboBox With {.Location = New Point(180, 6), .Size = New Size(150, 26), .DropDownStyle = ComboBoxStyle.DropDownList}
            _cmbHistFilter.Items.AddRange(New Object() {"all", "joined", "attended", "cancelled", "organized", "profile_updated"})
            _cmbHistFilter.SelectedIndex = 0
            AddHandler _cmbHistFilter.SelectedIndexChanged, Sub(s, e) LoadHistoryTab()
            logHeader.Controls.AddRange(New Control() {lblLogs, _cmbHistFilter})

            _lvHistoryLogs = New ListView With {.Dock = DockStyle.Fill, .View = View.Details, .FullRowSelect = True, .GridLines = True}
            _lvHistoryLogs.Columns.Add("Event / Item", 280)
            _lvHistoryLogs.Columns.Add("Action", 120)
            _lvHistoryLogs.Columns.Add("Details", 320)
            _lvHistoryLogs.Columns.Add("Date", 160)

            tab.Controls.Add(_lvHistoryLogs)
            tab.Controls.Add(logHeader)
            tab.Controls.Add(_lvPastEvents)
            tab.Controls.Add(lblPast)
            tab.Controls.Add(_lblHistStats)
        End Sub

        Private Sub LoadHistoryTab()
            Dim filter As String = If(_cmbHistFilter.SelectedItem IsNot Nothing, _cmbHistFilter.SelectedItem.ToString(), "all")
            Dim h = _store.GetHistory(_currentUser.Id, filter)
            _lvPastEvents.Items.Clear()

            If IsOrganizer() Then
                Dim allEvents = _store.ListEvents()
                Dim totalReg As Integer = allEvents.Sum(Function(ev) _store.GetEventRoster(ev.Id).Count)
                Dim activeEv As Integer = allEvents.Where(Function(ev) ev.Status = "upcoming" OrElse ev.Status = "ongoing").Count()
                Dim completedEv As Integer = allEvents.Where(Function(ev) ev.Status = "completed").Count()
                _lblHistStats.Text = String.Format("Events Created: {0}   |   Total Registrations: {1}   |   Upcoming/Ongoing: {2}   |   Completed: {3}",
                                                   allEvents.Count, totalReg, activeEv, completedEv)
                For Each ev In allEvents
                    Dim regCount = _store.GetEventRoster(ev.Id).Count
                    _lvPastEvents.Items.Add(New ListViewItem(String.Format("{0} | {1} | {2}/{3} registered", ev.Title, ev.Status.ToUpperInvariant(), regCount, ev.Capacity)))
                Next
            Else
                _lblHistStats.Text = String.Format("Active Registrations: {0}   |   Events Attended: {1}   |   Attendance Rate: {2}%   |   Past Events: {3}",
                                                   h.TotalJoined, h.AttendedCount, h.AttendanceRate, h.PastEventsCount)
                For Each line In h.PastEvents
                    _lvPastEvents.Items.Add(New ListViewItem(line))
                Next
            End If

            _lvHistoryLogs.Items.Clear()
            For Each log In h.Logs
                Dim item As New ListViewItem(log.EventTitle)
                item.SubItems.Add(log.Action)
                item.SubItems.Add(log.Details)
                item.SubItems.Add(DateTime.Parse(log.Timestamp).ToString("MMM dd, hh:mm tt"))
                _lvHistoryLogs.Items.Add(item)
            Next
        End Sub

        ' ---------------- ALERTS TAB ----------------
        Private Sub BuildAlertsTab(tab As TabPage)
            Dim topBar As New Panel With {.Dock = DockStyle.Top, .Height = 40}
            _lblAlertsCount = New Label With {.Location = New Point(0, 10), .AutoSize = True, .Font = New Font("Segoe UI", 9.5F, FontStyle.Bold)}
            Dim btnSync As New Button With {.Text = "Sync Reminders", .Location = New Point(300, 6), .Size = New Size(130, 28)}
            Dim btnReadSel As New Button With {.Text = "Mark Selected Read", .Location = New Point(440, 6), .Size = New Size(140, 28)}
            Dim btnReadAll As New Button With {.Text = "Mark All Read", .Location = New Point(590, 6), .Size = New Size(120, 28)}

            AddHandler btnSync.Click, Sub(s, e)
                                          Dim created = _store.GenerateUpcomingReminders(_currentUser.Id)
                                          SetStatus(If(created > 0, created & " new reminder(s) generated.", "Reminders up to date."))
                                          LoadAlertsTab()
                                      End Sub
            AddHandler btnReadSel.Click, Sub(s, e)
                                             If _lvAlerts.SelectedItems.Count > 0 Then
                                                 _store.MarkNotificationRead(_lvAlerts.SelectedItems(0).Tag.ToString(), _currentUser.Id)
                                                 LoadAlertsTab()
                                             End If
                                         End Sub
            AddHandler btnReadAll.Click, Sub(s, e)
                                             _store.MarkNotificationRead("all", _currentUser.Id)
                                             SetStatus("All notifications marked read.")
                                             LoadAlertsTab()
                                         End Sub
            topBar.Controls.AddRange(New Control() {_lblAlertsCount, btnSync, btnReadSel, btnReadAll})

            _lvAlerts = New ListView With {.Dock = DockStyle.Fill, .View = View.Details, .FullRowSelect = True, .GridLines = True}
            _lvAlerts.Columns.Add("Status", 80)
            _lvAlerts.Columns.Add("Title", 280)
            _lvAlerts.Columns.Add("Message", 390)
            _lvAlerts.Columns.Add("Date", 140)

            tab.Controls.Add(_lvAlerts)
            tab.Controls.Add(topBar)
        End Sub

        Private Sub LoadAlertsTab()
            Dim items = _store.GetNotifications(_currentUser.Id)
            Dim unread As Integer = items.Where(Function(n) Not n.IsRead).Count()
            _lblAlertsCount.Text = String.Format("Notifications ({0} unread)", unread)
            _tabs.TabPages(3).Text = If(unread > 0, String.Format("Alerts ({0})", unread), "Alerts")

            _lvAlerts.Items.Clear()
            For Each n In items
                Dim row As New ListViewItem(If(n.IsRead, "Read", "UNREAD")) With {.Tag = n.Id}
                row.SubItems.Add(n.Title)
                row.SubItems.Add(n.Message)
                row.SubItems.Add(DateTime.Parse(n.CreatedAt).ToString("MMM dd, hh:mm tt"))
                _lvAlerts.Items.Add(row)
            Next
        End Sub

        ' ---------------- PROFILE TAB ----------------
        Private Sub BuildProfileTab(tab As TabPage)
            Dim y As Integer = 10
            _txtProfName = AddProfileField(tab, "Full Name", 16, y, 280)
            _txtProfEmail = AddProfileField(tab, "ADSSU Email", 320, y, 280)
            _txtProfPhone = AddProfileField(tab, "Mobile Number", 620, y, 220)
            y += 54

            _txtProfDept = AddProfileField(tab, "College / Department", 16, y, 280)
            _txtProfCourse = AddProfileField(tab, "Program / Course", 320, y, 280)
            _txtProfYear = AddProfileField(tab, "Year Level", 620, y, 220)
            y += 54

            Dim lblBio As New Label With {.Text = "Bio", .Location = New Point(16, y), .AutoSize = True}
            _txtProfBio = New TextBox With {.Location = New Point(16, y + 20), .Size = New Size(824, 54), .Multiline = True}
            tab.Controls.AddRange(New Control() {lblBio, _txtProfBio})
            y += 84

            Dim lblInt As New Label With {.Text = "Event Interests", .Location = New Point(16, y), .AutoSize = True}
            tab.Controls.Add(lblInt)
            Dim ix As Integer = 16
            For Each cat In New String() {"Tech", "Leadership", "Sports", "Academic", "Cultural"}
                Dim chk As New CheckBox With {.Text = cat, .Location = New Point(ix, y + 22), .AutoSize = True}
                _chkInterests(cat) = chk
                tab.Controls.Add(chk)
                ix += 110
            Next
            y += 58

            Dim lblLead As New Label With {.Text = "Reminder Lead Time", .Location = New Point(16, y), .AutoSize = True}
            _cmbPrefLead = New ComboBox With {.Location = New Point(16, y + 22), .Size = New Size(220, 26), .DropDownStyle = ComboBoxStyle.DropDownList}
            _cmbPrefLead.Items.AddRange(New Object() {"24h", "1h"})

            _chkPrefPush = New CheckBox With {.Text = "In-App Reminders", .Location = New Point(260, y + 24), .AutoSize = True}
            _chkPrefSchedule = New CheckBox With {.Text = "Schedule Change Alerts", .Location = New Point(420, y + 24), .AutoSize = True}
            _chkPrefEmail = New CheckBox With {.Text = "Weekly Event Digest", .Location = New Point(610, y + 24), .AutoSize = True}
            tab.Controls.AddRange(New Control() {lblLead, _cmbPrefLead, _chkPrefPush, _chkPrefSchedule, _chkPrefEmail})
            y += 64

            Dim btnSaveProfile As New Button With {
                .Text = "Save Profile & Preferences",
                .Location = New Point(16, y),
                .Size = New Size(220, 34),
                .BackColor = Color.FromArgb(34, 34, 34),
                .ForeColor = Color.White,
                .FlatStyle = FlatStyle.Flat
            }
            AddHandler btnSaveProfile.Click, AddressOf OnSaveProfileClick
            tab.Controls.Add(btnSaveProfile)
        End Sub

        Private Function AddProfileField(parent As Control, labelText As String, x As Integer, y As Integer, width As Integer) As TextBox
            Dim lbl As New Label With {.Text = labelText, .Location = New Point(x, y), .AutoSize = True}
            Dim tb As New TextBox With {.Location = New Point(x, y + 20), .Size = New Size(width, 24)}
            parent.Controls.Add(lbl)
            parent.Controls.Add(tb)
            Return tb
        End Function

        Private Sub LoadProfileTab()
            _txtProfName.Text = _currentUser.Name
            _txtProfEmail.Text = _currentUser.Email
            _txtProfPhone.Text = _currentUser.Phone
            _txtProfDept.Text = _currentUser.Department
            _txtProfCourse.Text = _currentUser.Course
            _txtProfYear.Text = _currentUser.YearLevel
            _txtProfBio.Text = _currentUser.Bio

            For Each kvp In _chkInterests
                kvp.Value.Checked = (_currentUser.Interests IsNot Nothing AndAlso _currentUser.Interests.Contains(kvp.Key))
            Next

            Dim prefs = If(_currentUser.Preferences, New UserPreferences())
            _cmbPrefLead.SelectedItem = If(prefs.ReminderLead = "1h", "1h", "24h")
            _chkPrefPush.Checked = prefs.PushAlerts
            _chkPrefSchedule.Checked = prefs.ScheduleChangeAlerts
            _chkPrefEmail.Checked = prefs.EmailDigest
        End Sub

        Private Sub OnSaveProfileClick(sender As Object, e As EventArgs)
            Try
                Dim updated As New UserProfile With {
                    .Name = _txtProfName.Text.Trim(),
                    .Email = _txtProfEmail.Text.Trim(),
                    .Phone = _txtProfPhone.Text.Trim(),
                    .Department = _txtProfDept.Text.Trim(),
                    .Course = _txtProfCourse.Text.Trim(),
                    .YearLevel = _txtProfYear.Text.Trim(),
                    .Bio = _txtProfBio.Text.Trim(),
                    .Interests = _chkInterests.Where(Function(k) k.Value.Checked).Select(Function(k) k.Key).ToList(),
                    .Preferences = New UserPreferences With {
                        .ReminderLead = _cmbPrefLead.SelectedItem.ToString(),
                        .PushAlerts = _chkPrefPush.Checked,
                        .ScheduleChangeAlerts = _chkPrefSchedule.Checked,
                        .EmailDigest = _chkPrefEmail.Checked
                    }
                }
                _store.UpdateProfile(_currentUser.Id, updated)
                _currentUser = _store.GetUserById(_currentUser.Id)
                SetStatus("Profile and preferences saved.")
                RefreshAll()
            Catch ex As Exception
                MessageBox.Show(ex.Message, "Profile Error", MessageBoxButtons.OK, MessageBoxIcon.Warning)
            End Try
        End Sub

        Private Sub RefreshAll()
            _store.Reload()
            Dim latestUser = _store.GetUserById(_currentUser.Id)
            If latestUser IsNot Nothing Then _currentUser = latestUser
            _lblHeaderUser.Text = String.Format("{0} ({1} | {2})", _currentUser.Name, _currentUser.StudentId, _currentUser.Role.ToUpperInvariant())
            LoadEventsList()
            LoadAttendanceTab()
            LoadHistoryTab()
            LoadAlertsTab()
            LoadProfileTab()
        End Sub
    End Class

