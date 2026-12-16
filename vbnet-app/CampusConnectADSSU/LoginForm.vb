Option Strict Off
Option Explicit On

Imports System
Imports System.Drawing
Imports System.Windows.Forms

    Public Class LoginForm
        Inherits Form

        Private ReadOnly _store As CampusStore
        Public Property AuthenticatedUser As UserProfile

        Private _portalMode As String = "student"
        Private _btnPortalStudent As Button
        Private _btnPortalAdmin As Button
        Private _tabSignIn As TabPage
        Private _tabRegister As TabPage
        Private _lblLoginIdLabel As Label
        Private _authTabs As TabControl
        Private _txtLoginId As TextBox
        Private _txtLoginPass As TextBox
        Private _lblLoginError As Label

        Private _txtRegId As TextBox
        Private _txtRegName As TextBox
        Private _txtRegEmail As TextBox
        Private _txtRegCourse As TextBox
        Private _txtRegYear As TextBox
        Private _txtRegPass As TextBox
        Private _lblRegError As Label

        Public Sub New(store As CampusStore)
            _store = store
            InitializeLayout()
        End Sub

        Private Sub InitializeLayout()
            Me.Text = "Campus Connect - ADSSU | Sign In"
            Me.Size = New Size(480, 515)
            Me.StartPosition = FormStartPosition.CenterScreen
            Me.FormBorderStyle = FormBorderStyle.FixedDialog
            Me.MaximizeBox = False
            Me.BackColor = Color.FromArgb(244, 246, 250)
            Me.Font = New Font("Segoe UI", 9.5F)

            Dim lblTitle As New Label With {
                .Text = "Campus Connect - ADSSU",
                .Font = New Font("Segoe UI", 15.0F, FontStyle.Bold),
                .ForeColor = Color.FromArgb(30, 58, 138),
                .Location = New Point(24, 16),
                .AutoSize = True
            }
            Dim lblSub As New Label With {
                .Text = "Student Event and Participation Management System",
                .ForeColor = Color.DimGray,
                .Location = New Point(24, 46),
                .AutoSize = True
            }

            _btnPortalStudent = New Button With {
                .Text = "Student Portal",
                .Location = New Point(24, 78),
                .Size = New Size(204, 32),
                .FlatStyle = FlatStyle.Flat
            }
            _btnPortalAdmin = New Button With {
                .Text = "Admin / Organizer Panel",
                .Location = New Point(236, 78),
                .Size = New Size(204, 32),
                .FlatStyle = FlatStyle.Flat
            }
            AddHandler _btnPortalStudent.Click, Sub(s, e) SetPortalMode("student")
            AddHandler _btnPortalAdmin.Click, Sub(s, e) SetPortalMode("admin")

            _authTabs = New TabControl With {
                .Location = New Point(24, 118),
                .Size = New Size(416, 342)
            }

            _tabSignIn = New TabPage("Sign In") With {.BackColor = Color.White, .Padding = New Padding(12)}
            _tabRegister = New TabPage("Create Account") With {.BackColor = Color.White, .Padding = New Padding(12)}

            BuildSignInTab(_tabSignIn)
            BuildRegisterTab(_tabRegister)

            _authTabs.TabPages.Add(_tabSignIn)
            _authTabs.TabPages.Add(_tabRegister)

            Me.Controls.Add(lblTitle)
            Me.Controls.Add(lblSub)
            Me.Controls.Add(_btnPortalStudent)
            Me.Controls.Add(_btnPortalAdmin)
            Me.Controls.Add(_authTabs)

            SetPortalMode("student")
        End Sub

        Private Sub BuildSignInTab(tab As TabPage)
            _lblLoginIdLabel = New Label With {.Text = "Student ID or ADSSU Email", .Location = New Point(16, 18), .AutoSize = True}
            _txtLoginId = New TextBox With {.Location = New Point(16, 40), .Size = New Size(370, 26), .Text = ""}

            Dim lblPass As New Label With {.Text = "Password", .Location = New Point(16, 78), .AutoSize = True}
            _txtLoginPass = New TextBox With {.Location = New Point(16, 100), .Size = New Size(370, 26), .UseSystemPasswordChar = True, .Text = ""}

            _lblLoginError = New Label With {
                .Text = "",
                .ForeColor = Color.Firebrick,
                .Location = New Point(16, 134),
                .Size = New Size(370, 32)
            }

            Dim btnSignIn As New Button With {
                .Text = "Sign In",
                .Location = New Point(16, 174),
                .Size = New Size(370, 34),
                .BackColor = Color.FromArgb(30, 58, 138),
                .ForeColor = Color.White,
                .FlatStyle = FlatStyle.Flat
            }
            AddHandler btnSignIn.Click, AddressOf OnSignInClick
            Me.AcceptButton = btnSignIn

            tab.Controls.AddRange(New Control() {_lblLoginIdLabel, _txtLoginId, lblPass, _txtLoginPass, _lblLoginError, btnSignIn})
        End Sub

        Private Sub BuildRegisterTab(tab As TabPage)
            Dim y As Integer = 12
            _txtRegId = AddField(tab, "ADSSU Student ID", y, "2024-00999") : y += 46
            _txtRegName = AddField(tab, "Full Name", y, "") : y += 46
            _txtRegEmail = AddField(tab, "ADSSU Email", y, "") : y += 46

            Dim lblCourse As New Label With {.Text = "Course", .Location = New Point(16, y), .AutoSize = True}
            Dim lblYear As New Label With {.Text = "Year Level", .Location = New Point(210, y), .AutoSize = True}
            _txtRegCourse = New TextBox With {.Location = New Point(16, y + 20), .Size = New Size(182, 24), .Text = "BS Information Technology"}
            _txtRegYear = New TextBox With {.Location = New Point(210, y + 20), .Size = New Size(176, 24), .Text = "1st Year"}
            tab.Controls.AddRange(New Control() {lblCourse, lblYear, _txtRegCourse, _txtRegYear})
            y += 48

            _txtRegPass = AddField(tab, "Password", y, "")
            _txtRegPass.UseSystemPasswordChar = True
            y += 48

            _lblRegError = New Label With {.Text = "", .ForeColor = Color.Firebrick, .Location = New Point(16, y), .Size = New Size(370, 18)}
            Dim btnCreate As New Button With {
                .Text = "Create Account & Sign In",
                .Location = New Point(16, y + 20),
                .Size = New Size(370, 32),
                .BackColor = Color.FromArgb(30, 58, 138),
                .ForeColor = Color.White,
                .FlatStyle = FlatStyle.Flat
            }
            AddHandler btnCreate.Click, AddressOf OnRegisterClick
            tab.Controls.AddRange(New Control() {_lblRegError, btnCreate})
        End Sub

        Private Function AddField(parent As Control, labelText As String, topY As Integer, defaultVal As String) As TextBox
            Dim lbl As New Label With {.Text = labelText, .Location = New Point(16, topY), .AutoSize = True}
            Dim tb As New TextBox With {.Location = New Point(16, topY + 20), .Size = New Size(370, 24), .Text = defaultVal}
            parent.Controls.Add(lbl)
            parent.Controls.Add(tb)
            Return tb
        End Function

        Private Sub SetPortalMode(mode As String)
            _portalMode = If(mode = "admin", "admin", "student")
            _lblLoginError.Text = ""

            If _portalMode = "admin" Then
                _btnPortalAdmin.BackColor = Color.FromArgb(30, 58, 138)
                _btnPortalAdmin.ForeColor = Color.White
                _btnPortalStudent.BackColor = Color.White
                _btnPortalStudent.ForeColor = Color.FromArgb(24, 34, 48)
                _lblLoginIdLabel.Text = "Organizer ID or ADSSU Email"
                If _authTabs.TabPages.Contains(_tabRegister) Then
                    _authTabs.TabPages.Remove(_tabRegister)
                End If
                _authTabs.SelectedTab = _tabSignIn
            Else
                _btnPortalStudent.BackColor = Color.FromArgb(30, 58, 138)
                _btnPortalStudent.ForeColor = Color.White
                _btnPortalAdmin.BackColor = Color.White
                _btnPortalAdmin.ForeColor = Color.FromArgb(24, 34, 48)
                _lblLoginIdLabel.Text = "Student ID or ADSSU Email"
                If Not _authTabs.TabPages.Contains(_tabRegister) Then
                    _authTabs.TabPages.Add(_tabRegister)
                End If
            End If
        End Sub

        Private Sub OnSignInClick(sender As Object, e As EventArgs)
            Try
                _lblLoginError.Text = ""
                Dim user = _store.Authenticate(_txtLoginId.Text, _txtLoginPass.Text)
                If _portalMode = "admin" AndAlso user.Role <> "organizer" Then
                    _lblLoginError.Text = "Please use the Student Portal to sign in with a student account."
                    Return
                End If
                If _portalMode = "student" AndAlso user.Role = "organizer" Then
                    _lblLoginError.Text = "Please use the Admin / Organizer Panel to sign in with an organizer account."
                    Return
                End If
                AuthenticatedUser = user
                Me.DialogResult = DialogResult.OK
                Me.Close()
            Catch ex As Exception
                _lblLoginError.Text = ex.Message
            End Try
        End Sub

        Private Sub OnRegisterClick(sender As Object, e As EventArgs)
            Try
                _lblRegError.Text = ""
                AuthenticatedUser = _store.RegisterUser(
                    _txtRegId.Text,
                    _txtRegName.Text,
                    _txtRegEmail.Text,
                    _txtRegPass.Text,
                    _txtRegCourse.Text,
                    _txtRegYear.Text
                )
                Me.DialogResult = DialogResult.OK
                Me.Close()
            Catch ex As Exception
                _lblRegError.Text = ex.Message
            End Try
        End Sub
    End Class

