Option Strict Off
Option Explicit On

Imports System
Imports System.Windows.Forms

    Public Module Program
        <STAThread>
        Public Sub Main()
            Application.EnableVisualStyles()
            Application.SetCompatibleTextRenderingDefault(False)

            Dim store As New CampusStore()

            While True
                Dim login As New LoginForm(store)
                If login.ShowDialog() <> DialogResult.OK OrElse login.AuthenticatedUser Is Nothing Then
                    Exit While
                End If

                Dim mainWin As New MainForm(store, login.AuthenticatedUser)
                Application.Run(mainWin)
                If Not mainWin.LogoutRequested Then
                    Exit While
                End If
            End While
        End Sub
    End Module

