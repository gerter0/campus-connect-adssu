Option Strict Off
Option Explicit On

Imports System
Imports System.Drawing
Imports System.Windows.Forms

    Public Class LoginForm
        Inherits Form

        Private ReadOnly _store As CampusStore
        Public Property AuthenticatedUser As UserProfile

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
            Me.Size = New Size(480, 480)
            Me.StartPosition = FormStartPosition.CenterScreen
            Me.FormBorderStyle = FormBorderStyle.FixedDialog
            Me.MaximizeBox = False
            Me.BackColor = Color.White
            Me.Font = New Font("Segoe UI", 9.5F)

            Dim lblTitle As New Label With {
                .Text = "Campus Connect - ADSSU",
                .Font = New Font("Segoe UI", 15.0F, FontStyle.Bold),
                .Location = New Point(24, 18),
                .AutoSize = True
            }
            Dim lblSub As New Label With {
                .Text = "Student Event and Participation Management System",
                .ForeColor = Color.DimGray,
                .Location = New Point(24, 48),
                .AutoSize = True
            }

            _authTabs = New TabControl With {
                .Location = New Point(24, 82),
                .Size = New Size(416, 342)
            }

            Dim tabSignIn As New TabPage("Sign In") With {.BackColor = Color.White, .Padding = New Padding(12)}
            Dim tabRegister As New TabPage("Create Account") With {.BackColor = Color.White, .Padding = New Padding(12)}

            BuildSignInTab(tabSignIn)
            BuildRegisterTab(tabRegister)

            _authTabs.TabPages.Add(tabSignIn)
            _authTabs.TabPages.Add(tabRegister)

            Me.Controls.Add(lblTitle)
            Me.Controls.Add(lblSub)
            Me.Controls.Add(_authTabs)
        End Sub

        Private Sub BuildSignInTab(tab As TabPage)
            Dim lblId As New Label With {.Text = "Student ID or ADSSU Email", .Location = New Point(16, 18), .AutoSize = True}
            _txtLoginId = New TextBox With {.Location = New Point(16, 40), .Size = New Size(370, 26), .Text = "2024-00142"}

            Dim lblPass As New Label With {.Text = "Password (demo: adssu123)", .Location = New Point(16, 78), .AutoSize = True}
            _txtLoginPass = New TextBox With {.Location = New Point(16, 100), .Size = New Size(370, 26), .UseSystemPasswordChar = True, .Text = "adssu123"}

            _lblLoginError = New Label With {
                .Text = "",
                .ForeColor = Color.Firebrick,
                .Location = New Point(16, 134),
                .Size = New Size(370, 22)
            }

            Dim btnSignIn As New Button With {
                .Text = "Sign In",
                .Location = New Point(16, 162),
                .Size = New Size(370, 34),
                .BackColor = Color.FromArgb(34, 34, 34),
                .ForeColor = Color.White,
                .FlatStyle = FlatStyle.Flat
            }
            AddHandler btnSignIn.Click, AddressOf OnSignInClick
            Me.AcceptButton = btnSignIn

            Dim lblDemo As New Label With {
                .Text = "Quick Demo Accounts:",
                .ForeColor = Color.DimGray,
                .Location = New Point(16, 214),
                .AutoSize = True
            }

            Dim btnDemoStudent As New Button With {
                .Text = "Student (Mara Villanueva)",
                .Location = New Point(16, 238),
                .Size = New Size(180, 32)
            }
            AddHandler btnDemoStudent.Click, Sub(s, e) QuickLogin("2024-00142", "adssu123")

            Dim btnDemoOrg As New Button With {
                .Text = "Organizer (ADSSU SSC)",
                .Location = New Point(206, 238),
                .Size = New Size(180, 32)
            }
            AddHandler btnDemoOrg.Click, Sub(s, e) QuickLogin("ORG-SSC-01", "adssu123")

            tab.Controls.AddRange(New Control() {lblId, _txtLoginId, lblPass, _txtLoginPass, _lblLoginError, btnSignIn, lblDemo, btnDemoStudent, btnDemoOrg})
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
                .BackColor = Color.FromArgb(34, 34, 34),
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

        Private Sub QuickLogin(id As String, pass As String)
            _txtLoginId.Text = id
            _txtLoginPass.Text = pass
            OnSignInClick(Nothing, EventArgs.Empty)
        End Sub

        Private Sub OnSignInClick(sender As Object, e As EventArgs)
            Try
                _lblLoginError.Text = ""
                AuthenticatedUser = _store.Authenticate(_txtLoginId.Text, _txtLoginPass.Text)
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

