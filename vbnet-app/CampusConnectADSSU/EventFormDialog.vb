Option Strict Off
Option Explicit On

Imports System
Imports System.Collections.Generic
Imports System.Drawing
Imports System.Text
Imports System.Windows.Forms

    Public Class EventFormDialog
        Inherits Form

        Public Property ResultEvent As EventItem

        Private _txtTitle As TextBox
        Private _cmbCategory As ComboBox
        Private _cmbStatus As ComboBox
        Private _txtVenue As TextBox
        Private _dtStart As DateTimePicker
        Private _dtEnd As DateTimePicker
        Private _numCapacity As NumericUpDown
        Private _txtCode As TextBox
        Private _txtDesc As TextBox
        Private _txtSchedule As TextBox

        Public Sub New(Optional existing As EventItem = Nothing)
            InitializeLayout(existing)
        End Sub

        Private Sub InitializeLayout(existing As EventItem)
            Dim isEdit As Boolean = (existing IsNot Nothing)
            Me.Text = If(isEdit, "Edit Event & Schedule", "Post New ADSSU Event")
            Me.Size = New Size(520, 560)
            Me.StartPosition = FormStartPosition.CenterParent
            Me.FormBorderStyle = FormBorderStyle.FixedDialog
            Me.MaximizeBox = False
            Me.BackColor = Color.White
            Me.Font = New Font("Segoe UI", 9.0F)

            Dim y As Integer = 14
            _txtTitle = AddLabeledText("Event Title", y, If(isEdit, existing.Title, "")) : y += 48

            Dim lblCat As New Label With {.Text = "Category", .Location = New Point(16, y), .AutoSize = True}
            Dim lblStat As New Label With {.Text = "Status", .Location = New Point(260, y), .AutoSize = True}
            _cmbCategory = New ComboBox With {.Location = New Point(16, y + 20), .Size = New Size(228, 24), .DropDownStyle = ComboBoxStyle.DropDownList}
            _cmbCategory.Items.AddRange(New Object() {"Tech", "Leadership", "Sports", "Academic", "Cultural"})
            _cmbCategory.SelectedItem = If(isEdit, existing.Category, "Tech")

            _cmbStatus = New ComboBox With {.Location = New Point(260, y + 20), .Size = New Size(228, 24), .DropDownStyle = ComboBoxStyle.DropDownList}
            _cmbStatus.Items.AddRange(New Object() {"upcoming", "ongoing", "completed", "cancelled"})
            _cmbStatus.SelectedItem = If(isEdit, existing.Status, "upcoming")
            Me.Controls.AddRange(New Control() {lblCat, lblStat, _cmbCategory, _cmbStatus})
            y += 50

            _txtVenue = AddLabeledText("Venue", y, If(isEdit, existing.Venue, "")) : y += 48

            Dim lblStart As New Label With {.Text = "Start Date & Time", .Location = New Point(16, y), .AutoSize = True}
            Dim lblEnd As New Label With {.Text = "End Date & Time", .Location = New Point(260, y), .AutoSize = True}
            _dtStart = New DateTimePicker With {.Location = New Point(16, y + 20), .Size = New Size(228, 24), .Format = DateTimePickerFormat.Custom, .CustomFormat = "MMM dd, yyyy hh:mm tt"}
            _dtEnd = New DateTimePicker With {.Location = New Point(260, y + 20), .Size = New Size(228, 24), .Format = DateTimePickerFormat.Custom, .CustomFormat = "MMM dd, yyyy hh:mm tt"}
            If isEdit Then
                _dtStart.Value = DateTime.Parse(existing.StartTime)
                _dtEnd.Value = DateTime.Parse(existing.EndTime)
            Else
                _dtStart.Value = DateTime.Now.AddHours(2)
                _dtEnd.Value = DateTime.Now.AddHours(5)
            End If
            Me.Controls.AddRange(New Control() {lblStart, lblEnd, _dtStart, _dtEnd})
            y += 50

            Dim lblCap As New Label With {.Text = "Capacity", .Location = New Point(16, y), .AutoSize = True}
            Dim lblCode As New Label With {.Text = "Check-In Code", .Location = New Point(260, y), .AutoSize = True}
            _numCapacity = New NumericUpDown With {.Location = New Point(16, y + 20), .Size = New Size(228, 24), .Minimum = 1, .Maximum = 5000, .Value = If(isEdit, existing.Capacity, 100)}
            _txtCode = New TextBox With {.Location = New Point(260, y + 20), .Size = New Size(228, 24), .Text = If(isEdit, existing.CheckInCode, "")}
            Me.Controls.AddRange(New Control() {lblCap, lblCode, _numCapacity, _txtCode})
            y += 50

            Dim lblDesc As New Label With {.Text = "Description", .Location = New Point(16, y), .AutoSize = True}
            _txtDesc = New TextBox With {.Location = New Point(16, y + 20), .Size = New Size(472, 54), .Multiline = True, .Text = If(isEdit, existing.Description, "")}
            Me.Controls.AddRange(New Control() {lblDesc, _txtDesc})
            y += 82

            Dim lblSched As New Label With {.Text = "Schedule Slots (one per line: Time | Activity)", .Location = New Point(16, y), .AutoSize = True}
            _txtSchedule = New TextBox With {.Location = New Point(16, y + 20), .Size = New Size(472, 84), .Multiline = True, .ScrollBars = ScrollBars.Vertical}
            If isEdit AndAlso existing.Schedule IsNot Nothing Then
                Dim sb As New StringBuilder()
                For Each s In existing.Schedule
                    sb.AppendLine(s.Time & " | " & s.Activity)
                Next
                _txtSchedule.Text = sb.ToString()
            Else
                _txtSchedule.Text = "09:00 AM | Registration & Opening" & Environment.NewLine & "10:00 AM | Main Program"
            End If
            Me.Controls.AddRange(New Control() {lblSched, _txtSchedule})
            y += 116

            Dim btnSave As New Button With {
                .Text = If(isEdit, "Save Changes", "Publish Event"),
                .Location = New Point(296, y),
                .Size = New Size(100, 30),
                .BackColor = Color.FromArgb(34, 34, 34),
                .ForeColor = Color.White,
                .FlatStyle = FlatStyle.Flat
            }
            Dim btnCancel As New Button With {.Text = "Cancel", .Location = New Point(404, y), .Size = New Size(84, 30)}
            AddHandler btnCancel.Click, Sub(s, e)
                                            Me.DialogResult = DialogResult.Cancel
                                            Me.Close()
                                        End Sub
            AddHandler btnSave.Click, Sub(s, e) SaveForm(existing)

            Me.Controls.AddRange(New Control() {btnSave, btnCancel})
        End Sub

        Private Function AddLabeledText(labelText As String, topY As Integer, defaultVal As String) As TextBox
            Dim lbl As New Label With {.Text = labelText, .Location = New Point(16, topY), .AutoSize = True}
            Dim tb As New TextBox With {.Location = New Point(16, topY + 20), .Size = New Size(472, 24), .Text = defaultVal}
            Me.Controls.Add(lbl)
            Me.Controls.Add(tb)
            Return tb
        End Function

        Private Sub SaveForm(existing As EventItem)
            If String.IsNullOrWhiteSpace(_txtTitle.Text) OrElse String.IsNullOrWhiteSpace(_txtVenue.Text) Then
                MessageBox.Show("Title and Venue are required.", "Validation", MessageBoxButtons.OK, MessageBoxIcon.Warning)
                Return
            End If
            If _dtEnd.Value <= _dtStart.Value Then
                MessageBox.Show("End time must be after start time.", "Validation", MessageBoxButtons.OK, MessageBoxIcon.Warning)
                Return
            End If
            If CInt(_numCapacity.Value) < 1 Then
                MessageBox.Show("Capacity must be at least 1.", "Validation", MessageBoxButtons.OK, MessageBoxIcon.Warning)
                Return
            End If

            Dim slots As New List(Of ScheduleSlot)()
            For Each rawLine In _txtSchedule.Lines
                If String.IsNullOrWhiteSpace(rawLine) Then Continue For
                Dim parts = rawLine.Split("|"c)
                If parts.Length >= 2 Then
                    slots.Add(New ScheduleSlot With {.Time = parts(0).Trim(), .Activity = parts(1).Trim()})
                Else
                    slots.Add(New ScheduleSlot With {.Time = "TBA", .Activity = rawLine.Trim()})
                End If
            Next

            Dim item As New EventItem With {
                .Id = If(existing IsNot Nothing, existing.Id, ""),
                .Title = _txtTitle.Text.Trim(),
                .Category = _cmbCategory.SelectedItem.ToString(),
                .Status = _cmbStatus.SelectedItem.ToString(),
                .Venue = _txtVenue.Text.Trim(),
                .StartTime = _dtStart.Value.ToString("o"),
                .EndTime = _dtEnd.Value.ToString("o"),
                .Capacity = CInt(_numCapacity.Value),
                .CheckInCode = _txtCode.Text.Trim(),
                .Description = _txtDesc.Text.Trim(),
                .Schedule = slots
            }
            ResultEvent = item
            Me.DialogResult = DialogResult.OK
            Me.Close()
        End Sub
    End Class

