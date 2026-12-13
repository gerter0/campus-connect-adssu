Option Strict Off
Option Explicit On

Imports System
Imports System.IO
Imports CampusConnectADSSU

Public Module StoreTests
    Public Sub Main()
        Dim tempDir As String = Path.Combine(Path.GetTempPath(), "adssu-vb-test-" & Guid.NewGuid().ToString("N").Substring(0, 6))
        Directory.CreateDirectory(tempDir)
        Dim dataFile As String = Path.Combine(tempDir, "campus_connect_vb.json")

        Try
            Dim store As New CampusStore(dataFile)

            ' 1. Auth & Account Registration
            Dim stu = store.Authenticate("2024-00142", "adssu123")
            If stu Is Nothing OrElse stu.Role <> "student" Then Throw New Exception("Student auth failed")

            Dim badAuth As Boolean = False
            Try
                store.Authenticate("2024-00142", "wrong")
            Catch
                badAuth = True
            End Try
            If Not badAuth Then Throw New Exception("Expected bad password failure")

            Dim regUser = store.RegisterUser("2024-00777", "Test User", "test@adssu.edu.ph", "pass123", "BSIT", "2nd Year")
            If regUser.StudentId <> "2024-00777" Then Throw New Exception("Registration failed")

            ' 2. Event Create & Update
            Dim org = store.Authenticate("ORG-SSC-01", "adssu123")
            Dim created = store.CreateEvent(New EventItem With {
                .Title = "VB.NET Campus Demo",
                .Category = "Tech",
                .Venue = "Lab 1",
                .StartTime = DateTime.Now.AddHours(3).ToString("o"),
                .EndTime = DateTime.Now.AddHours(5).ToString("o"),
                .Capacity = 40,
                .Status = "ongoing",
                .CheckInCode = "VBNET26"
            }, org)
            If store.ListEvents("Tech", "ongoing", "VB.NET").Count <> 1 Then Throw New Exception("Event list filter failed")

            ' 3. Join & Cancel & Attendance
            store.RegisterForEvent(created.Id, stu.Id)
            If Not store.IsUserRegistered(created.Id, stu.Id) Then Throw New Exception("Registration failed")

            Dim badCode As Boolean = False
            Try
                store.RecordAttendance(created.Id, stu.Id, "present", "QR/Code", stu.Id, "WRONG")
            Catch
                badCode = True
            End Try
            If Not badCode Then Throw New Exception("Expected invalid check-in code failure")

            store.RecordAttendance(created.Id, stu.Id, "present", "QR/Code", stu.Id, "VBNET26")
            If store.GetUserAttendanceStatus(created.Id, stu.Id) <> "present" Then Throw New Exception("Attendance failed")

            ' 4. Reminders & History & Profile
            Dim remCount = store.GenerateUpcomingReminders(stu.Id)
            Dim hist = store.GetHistory(stu.Id)
            If hist.AttendedCount < 2 Then Throw New Exception("History attended count failed")

            stu.YearLevel = "4th Year"
            store.UpdateProfile(stu.Id, stu)
            If store.GetUserById(stu.Id).YearLevel <> "4th Year" Then Throw New Exception("Profile update failed")

            store.DeleteEvent(created.Id)
            Console.WriteLine("ALL VB.NET CAMPUS CONNECT TESTS PASSED")
        Finally
            If Directory.Exists(tempDir) Then Directory.Delete(tempDir, True)
        End Try
    End Sub
End Module
