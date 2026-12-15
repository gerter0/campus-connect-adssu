Option Strict Off
Option Explicit On

Imports System
Imports System.Collections.Generic
Imports System.IO
Imports System.Linq
Imports System.Web.Script.Serialization

    Public Class UserPreferences
        Public Property ReminderLead As String = "24h"
        Public Property PushAlerts As Boolean = True
        Public Property EmailDigest As Boolean = True
        Public Property ScheduleChangeAlerts As Boolean = True
    End Class

    Public Class UserProfile
        Public Property Id As String = ""
        Public Property StudentId As String = ""
        Public Property Role As String = "student"
        Public Property Name As String = ""
        Public Property Email As String = ""
        Public Property Password As String = "adssu123"
        Public Property Phone As String = ""
        Public Property Department As String = ""
        Public Property Course As String = ""
        Public Property YearLevel As String = ""
        Public Property Bio As String = ""
        Public Property Interests As New List(Of String)()
        Public Property Preferences As New UserPreferences()

        Public Overrides Function ToString() As String
            Return String.Format("{0} ({1})", Name, Role)
        End Function
    End Class

    Public Class ScheduleSlot
        Public Property Time As String = ""
        Public Property Activity As String = ""
    End Class

    Public Class EventItem
        Public Property Id As String = ""
        Public Property Title As String = ""
        Public Property Category As String = "Academic"
        Public Property OrganizerId As String = ""
        Public Property OrganizerName As String = ""
        Public Property Venue As String = ""
        Public Property StartTime As String = ""
        Public Property EndTime As String = ""
        Public Property Capacity As Integer = 100
        Public Property Status As String = "upcoming"
        Public Property CheckInCode As String = ""
        Public Property Description As String = ""
        Public Property Schedule As New List(Of ScheduleSlot)()
        Public Property CreatedAt As String = ""
        Public Property UpdatedAt As String = ""

        Public Overrides Function ToString() As String
            Return String.Format("{0} ({1})", Title, Status)
        End Function
    End Class

    Public Class RegistrationItem
        Public Property Id As String = ""
        Public Property EventId As String = ""
        Public Property UserId As String = ""
        Public Property Status As String = "registered"
        Public Property RegisteredAt As String = ""
        Public Property UpdatedAt As String = ""
    End Class

    Public Class AttendanceRecord
        Public Property Id As String = ""
        Public Property EventId As String = ""
        Public Property UserId As String = ""
        Public Property Status As String = "present"
        Public Property Method As String = "Manual Roster"
        Public Property RecordedBy As String = ""
        Public Property RecordedAt As String = ""
    End Class

    Public Class NotificationItem
        Public Property Id As String = ""
        Public Property UserId As String = ""
        Public Property EventId As String = ""
        Public Property Type As String = ""
        Public Property Title As String = ""
        Public Property Message As String = ""
        Public Property IsRead As Boolean = False
        Public Property CreatedAt As String = ""
    End Class

    Public Class ActivityLogItem
        Public Property Id As String = ""
        Public Property UserId As String = ""
        Public Property EventId As String = ""
        Public Property EventTitle As String = ""
        Public Property Action As String = ""
        Public Property Details As String = ""
        Public Property Timestamp As String = ""
    End Class

    Public Class CampusDatabase
        Public Property Users As New List(Of UserProfile)()
        Public Property Events As New List(Of EventItem)()
        Public Property Registrations As New List(Of RegistrationItem)()
        Public Property Attendance As New List(Of AttendanceRecord)()
        Public Property Notifications As New List(Of NotificationItem)()
        Public Property ActivityLogs As New List(Of ActivityLogItem)()
    End Class

    Public Class RosterEntry
        Public Property UserId As String = ""
        Public Property StudentId As String = ""
        Public Property Name As String = ""
        Public Property Course As String = ""
        Public Property AttendanceStatus As String = "pending"
        Public Property Method As String = ""
    End Class

    Public Class HistorySummary
        Public Property TotalJoined As Integer
        Public Property AttendedCount As Integer
        Public Property AttendanceRate As Integer
        Public Property PastEventsCount As Integer
        Public Property PastEvents As New List(Of String)()
        Public Property Logs As New List(Of ActivityLogItem)()
    End Class

    Public Class CampusStore
        Private ReadOnly _dataFile As String
        Private ReadOnly _serializer As New JavaScriptSerializer()
        Public Property Data As CampusDatabase

        Public Sub New(Optional dataFilePath As String = Nothing)
            If String.IsNullOrEmpty(dataFilePath) Then
                Dim baseDir As String = AppDomain.CurrentDomain.BaseDirectory
                _dataFile = Path.Combine(baseDir, "data", "campus_connect_vb.json")
            Else
                _dataFile = dataFilePath
            End If
            _serializer.MaxJsonLength = Integer.MaxValue
            EnsureLoaded()
        End Sub

        Public ReadOnly Property DataFilePath As String
            Get
                Return _dataFile
            End Get
        End Property

        Private Shared Function GenerateId(prefix As String) As String
            Return prefix & "-" & Guid.NewGuid().ToString("N").Substring(0, 8)
        End Function

        Private Shared Function IsoNow() As String
            Return DateTime.Now.ToString("o")
        End Function

        Public Sub Reload()
            EnsureLoaded()
        End Sub

        Private Sub EnsureLoaded()
            Dim dir As String = Path.GetDirectoryName(_dataFile)
            If Not String.IsNullOrEmpty(dir) AndAlso Not Directory.Exists(dir) Then
                Directory.CreateDirectory(dir)
            End If

            If Not File.Exists(_dataFile) Then
                Data = CreateSeedData()
                Save()
            Else
                Dim raw As String = File.ReadAllText(_dataFile)
                Data = _serializer.Deserialize(Of CampusDatabase)(raw)
                If Data Is Nothing Then
                    Data = CreateSeedData()
                    Save()
                End If
            End If
        End Sub

        Public Sub Save()
            Dim tmp As String = _dataFile & ".tmp"
            Dim json As String = _serializer.Serialize(Data)
            File.WriteAllText(tmp, json)
            If File.Exists(_dataFile) Then
                File.Delete(_dataFile)
            End If
            File.Move(tmp, _dataFile)
        End Sub

        Private Shared Function CreateSeedData() As CampusDatabase
            Dim db As New CampusDatabase()
            Dim now As DateTime = DateTime.Now

            db.Users.Add(New UserProfile With {
                .Id = "stu-2024-00142",
                .StudentId = "2024-00142",
                .Role = "student",
                .Name = "Mara Villanueva",
                .Email = "mara.villanueva@adssu.edu.ph",
                .Phone = "+63 917 482 1904",
                .Department = "College of Computing & Information Sciences",
                .Course = "BS Information Technology",
                .YearLevel = "3rd Year",
                .Bio = "Active IT student interested in mobile apps, campus hackathons, and student leadership.",
                .Interests = New List(Of String) From {"Tech", "Academic", "Leadership"},
                .Preferences = New UserPreferences With {.ReminderLead = "24h", .PushAlerts = True, .EmailDigest = True, .ScheduleChangeAlerts = True}
            })

            db.Users.Add(New UserProfile With {
                .Id = "stu-2024-00218",
                .StudentId = "2024-00218",
                .Role = "student",
                .Name = "Rafael Mendoza",
                .Email = "rafael.mendoza@adssu.edu.ph",
                .Phone = "+63 918 305 7721",
                .Department = "College of Engineering & Technology",
                .Course = "BS Civil Engineering",
                .YearLevel = "2nd Year",
                .Bio = "Varsity track athlete and campus volunteer.",
                .Interests = New List(Of String) From {"Sports", "Cultural"},
                .Preferences = New UserPreferences With {.ReminderLead = "1h", .PushAlerts = True, .EmailDigest = False, .ScheduleChangeAlerts = True}
            })

            db.Users.Add(New UserProfile With {
                .Id = "org-ssc-01",
                .StudentId = "ORG-SSC-01",
                .Role = "organizer",
                .Name = "ADSSU Supreme Student Council",
                .Email = "ssc@adssu.edu.ph",
                .Phone = "+63 917 800 2026",
                .Department = "Office of Student Affairs & Services",
                .Course = "Student Governance",
                .YearLevel = "Organizer",
                .Bio = "Official student government body coordinating university-wide student events.",
                .Interests = New List(Of String) From {"Leadership", "Cultural", "Academic", "Sports"},
                .Preferences = New UserPreferences With {.ReminderLead = "24h", .PushAlerts = True, .EmailDigest = True, .ScheduleChangeAlerts = True}
            })

            db.Events.Add(New EventItem With {
                .Id = "evt-tech-summit",
                .Title = "ADSSU Innovation & Mobile Dev Summit",
                .Category = "Tech",
                .OrganizerId = "org-ssc-01",
                .OrganizerName = "ADSSU Supreme Student Council",
                .Venue = "ADSSU Main Auditorium, Bldg. A",
                .StartTime = now.AddHours(2).ToString("o"),
                .EndTime = now.AddHours(6).ToString("o"),
                .Capacity = 150,
                .Status = "ongoing",
                .CheckInCode = "ADSSU-TECH26",
                .Description = "Hands-on talks on campus digital transformation, mobile prototyping, and student innovation showcases.",
                .Schedule = New List(Of ScheduleSlot) From {
                    New ScheduleSlot With {.Time = "09:00 AM", .Activity = "Registration & Badge Check-in"},
                    New ScheduleSlot With {.Time = "09:30 AM", .Activity = "Opening Keynote: Smart Campus Systems"},
                    New ScheduleSlot With {.Time = "11:00 AM", .Activity = "UI/UX Workshop & Live Demo"},
                    New ScheduleSlot With {.Time = "01:00 PM", .Activity = "Student Project Showcase & Awarding"}
                },
                .CreatedAt = now.AddDays(-7).ToString("o"),
                .UpdatedAt = now.AddHours(-1).ToString("o")
            })

            db.Events.Add(New EventItem With {
                .Id = "evt-leadership-camp",
                .Title = "Student Leaders General Assembly 2026",
                .Category = "Leadership",
                .OrganizerId = "org-ssc-01",
                .OrganizerName = "ADSSU Supreme Student Council",
                .Venue = "University Amphitheater",
                .StartTime = now.AddDays(1).ToString("o"),
                .EndTime = now.AddDays(1).AddHours(3).ToString("o"),
                .Capacity = 200,
                .Status = "upcoming",
                .CheckInCode = "ADSSU-LEAD26",
                .Description = "Semester kickoff assembly for class officers, club presidents, and student volunteers.",
                .Schedule = New List(Of ScheduleSlot) From {
                    New ScheduleSlot With {.Time = "01:30 PM", .Activity = "Assembly Check-in & Kit Distribution"},
                    New ScheduleSlot With {.Time = "02:00 PM", .Activity = "Academic Calendar & Org Guidelines"},
                    New ScheduleSlot With {.Time = "03:30 PM", .Activity = "Committee Breakout Sessions"}
                },
                .CreatedAt = now.AddDays(-5).ToString("o"),
                .UpdatedAt = now.AddDays(-2).ToString("o")
            })

            db.Events.Add(New EventItem With {
                .Id = "evt-intramurals",
                .Title = "ADSSU Intramurals Opening & Fun Run",
                .Category = "Sports",
                .OrganizerId = "org-ssc-01",
                .OrganizerName = "ADSSU Sports & Athletics Office",
                .Venue = "ADSSU University Oval",
                .StartTime = now.AddDays(4).ToString("o"),
                .EndTime = now.AddDays(4).AddHours(5).ToString("o"),
                .Capacity = 300,
                .Status = "upcoming",
                .CheckInCode = "ADSSU-RUN26",
                .Description = "Annual inter-college parade, 5K campus fun run, and opening exhibition games.",
                .Schedule = New List(Of ScheduleSlot) From {
                    New ScheduleSlot With {.Time = "06:00 AM", .Activity = "Assembly & Warm-up Stretch"},
                    New ScheduleSlot With {.Time = "06:30 AM", .Activity = "5K Campus Fun Run Gun Start"},
                    New ScheduleSlot With {.Time = "08:30 AM", .Activity = "College Parade & Torch Lighting"}
                },
                .CreatedAt = now.AddDays(-4).ToString("o"),
                .UpdatedAt = now.AddDays(-4).ToString("o")
            })

            db.Events.Add(New EventItem With {
                .Id = "evt-research-colloquium",
                .Title = "Undergraduate Research Colloquium",
                .Category = "Academic",
                .OrganizerId = "org-ssc-01",
                .OrganizerName = "ADSSU Research & Extension Office",
                .Venue = "Innovation Hall, 3rd Floor",
                .StartTime = now.AddDays(7).ToString("o"),
                .EndTime = now.AddDays(7).AddHours(6).ToString("o"),
                .Capacity = 100,
                .Status = "upcoming",
                .CheckInCode = "ADSSU-RES26",
                .Description = "Paper and capstone poster presentations across Engineering, Education, and Computing.",
                .Schedule = New List(Of ScheduleSlot) From {
                    New ScheduleSlot With {.Time = "09:00 AM", .Activity = "Poster Exhibit Opening"},
                    New ScheduleSlot With {.Time = "10:30 AM", .Activity = "Parallel Paper Presentations"},
                    New ScheduleSlot With {.Time = "02:00 PM", .Activity = "Best Capstone Recognition"}
                },
                .CreatedAt = now.AddDays(-3).ToString("o"),
                .UpdatedAt = now.AddDays(-3).ToString("o")
            })

            db.Events.Add(New EventItem With {
                .Id = "evt-freshmen-orientation",
                .Title = "ADSSU Campus Orientation & Club Fair",
                .Category = "Cultural",
                .OrganizerId = "org-ssc-01",
                .OrganizerName = "ADSSU Supreme Student Council",
                .Venue = "ADSSU Gymnasium",
                .StartTime = now.AddDays(-10).ToString("o"),
                .EndTime = now.AddDays(-10).AddHours(7).ToString("o"),
                .Capacity = 400,
                .Status = "completed",
                .CheckInCode = "ADSSU-ORI26",
                .Description = "Welcome program introducing campus services, accredited student organizations, and cultural performances.",
                .Schedule = New List(Of ScheduleSlot) From {
                    New ScheduleSlot With {.Time = "08:30 AM", .Activity = "Welcome Remarks & Campus Tour"},
                    New ScheduleSlot With {.Time = "11:00 AM", .Activity = "Accredited Org Booth Hopping"},
                    New ScheduleSlot With {.Time = "02:00 PM", .Activity = "Cultural Night Showcase"}
                },
                .CreatedAt = now.AddDays(-20).ToString("o"),
                .UpdatedAt = now.AddDays(-10).ToString("o")
            })

            db.Registrations.Add(New RegistrationItem With {.Id = "reg-seed-1", .EventId = "evt-tech-summit", .UserId = "stu-2024-00142", .Status = "registered", .RegisteredAt = now.AddDays(-2).ToString("o"), .UpdatedAt = now.AddDays(-2).ToString("o")})
            db.Registrations.Add(New RegistrationItem With {.Id = "reg-seed-2", .EventId = "evt-leadership-camp", .UserId = "stu-2024-00142", .Status = "registered", .RegisteredAt = now.AddDays(-1).ToString("o"), .UpdatedAt = now.AddDays(-1).ToString("o")})
            db.Registrations.Add(New RegistrationItem With {.Id = "reg-seed-3", .EventId = "evt-tech-summit", .UserId = "stu-2024-00218", .Status = "registered", .RegisteredAt = now.AddDays(-1).ToString("o"), .UpdatedAt = now.AddDays(-1).ToString("o")})
            db.Registrations.Add(New RegistrationItem With {.Id = "reg-seed-4", .EventId = "evt-freshmen-orientation", .UserId = "stu-2024-00142", .Status = "registered", .RegisteredAt = now.AddDays(-15).ToString("o"), .UpdatedAt = now.AddDays(-15).ToString("o")})

            db.Attendance.Add(New AttendanceRecord With {.Id = "att-seed-1", .EventId = "evt-freshmen-orientation", .UserId = "stu-2024-00142", .Status = "present", .Method = "QR/Code", .RecordedBy = "org-ssc-01", .RecordedAt = now.AddDays(-10).ToString("o")})

            db.Notifications.Add(New NotificationItem With {.Id = "notif-seed-1", .UserId = "stu-2024-00142", .EventId = "evt-tech-summit", .Type = "reminder", .Title = "Event Starting Soon: ADSSU Innovation & Mobile Dev Summit", .Message = "Check-in is open at ADSSU Main Auditorium, Bldg. A. Use code ADSSU-TECH26.", .IsRead = False, .CreatedAt = now.AddHours(-1).ToString("o")})
            db.Notifications.Add(New NotificationItem With {.Id = "notif-seed-2", .UserId = "stu-2024-00142", .EventId = "evt-leadership-camp", .Type = "schedule_update", .Title = "Schedule Confirmed: Student Leaders General Assembly 2026", .Message = "Committee breakout rooms finalized at University Amphitheater.", .IsRead = False, .CreatedAt = now.AddDays(-1).ToString("o")})
            db.Notifications.Add(New NotificationItem With {.Id = "notif-seed-3", .UserId = "stu-2024-00142", .EventId = "evt-freshmen-orientation", .Type = "attendance", .Title = "Attendance Verified", .Message = "You were marked Present at ADSSU Campus Orientation & Club Fair.", .IsRead = True, .CreatedAt = now.AddDays(-10).ToString("o")})

            db.ActivityLogs.Add(New ActivityLogItem With {.Id = "act-seed-1", .UserId = "stu-2024-00142", .EventId = "evt-freshmen-orientation", .EventTitle = "ADSSU Campus Orientation & Club Fair", .Action = "attended", .Details = "Checked in as Present via QR/Code", .Timestamp = now.AddDays(-10).ToString("o")})
            db.ActivityLogs.Add(New ActivityLogItem With {.Id = "act-seed-2", .UserId = "stu-2024-00142", .EventId = "evt-tech-summit", .EventTitle = "ADSSU Innovation & Mobile Dev Summit", .Action = "joined", .Details = "Registered for event", .Timestamp = now.AddDays(-2).ToString("o")})
            db.ActivityLogs.Add(New ActivityLogItem With {.Id = "act-seed-3", .UserId = "stu-2024-00142", .EventId = "evt-leadership-camp", .EventTitle = "Student Leaders General Assembly 2026", .Action = "joined", .Details = "Registered for event", .Timestamp = now.AddDays(-1).ToString("o")})

            Return db
        End Function

        Public Function GetUserById(userId As String) As UserProfile
            Return Data.Users.FirstOrDefault(Function(u) u.Id = userId)
        End Function

        Public Function Authenticate(identifier As String, password As String) As UserProfile
            If String.IsNullOrWhiteSpace(identifier) Then Throw New Exception("Enter your Student ID or ADSSU Email.")
            Dim key As String = identifier.Trim()
            Dim user = Data.Users.FirstOrDefault(Function(u) String.Equals(u.StudentId, key, StringComparison.OrdinalIgnoreCase) OrElse
                                                              String.Equals(u.Email, key, StringComparison.OrdinalIgnoreCase))
            If user Is Nothing Then Throw New Exception("Account not found. Check your Student ID or email.")
            Dim expectedPass As String = If(String.IsNullOrEmpty(user.Password), "adssu123", user.Password)
            If Not String.Equals(expectedPass, If(password, ""), StringComparison.Ordinal) Then
                Throw New Exception("Incorrect password.")
            End If
            Return user
        End Function

        Public Function RegisterUser(studentId As String, name As String, email As String, password As String, course As String, yearLevel As String, Optional role As String = "student") As UserProfile
            If String.IsNullOrWhiteSpace(studentId) OrElse String.IsNullOrWhiteSpace(name) OrElse String.IsNullOrWhiteSpace(email) OrElse String.IsNullOrWhiteSpace(password) Then
                Throw New Exception("Student ID, Name, Email, and Password are required.")
            End If
            Dim mailTrimmed As String = email.Trim()
            If Not mailTrimmed.Contains("@") OrElse Not mailTrimmed.Contains(".") Then
                Throw New Exception("Please enter a valid ADSSU email address.")
            End If
            If password.Length < 6 Then
                Throw New Exception("Password must be at least 6 characters.")
            End If
            Dim exists = Data.Users.Any(Function(u) String.Equals(u.StudentId, studentId.Trim(), StringComparison.OrdinalIgnoreCase) OrElse
                                                    String.Equals(u.Email, email.Trim(), StringComparison.OrdinalIgnoreCase))
            If exists Then Throw New Exception("An account with that Student ID or Email already exists.")

            Dim newUser As New UserProfile With {
                .Id = GenerateId("stu"),
                .StudentId = studentId.Trim(),
                .Role = role,
                .Name = name.Trim(),
                .Email = email.Trim(),
                .Password = password,
                .Department = "ADSSU",
                .Course = If(String.IsNullOrWhiteSpace(course), "BS Information Technology", course.Trim()),
                .YearLevel = If(String.IsNullOrWhiteSpace(yearLevel), "1st Year", yearLevel.Trim()),
                .Preferences = New UserPreferences()
            }
            Data.Users.Add(newUser)
            AddLog(newUser.Id, "", "Account Created", "profile_updated", "Registered new Campus Connect account")
            Save()
            Return newUser
        End Function

        Public Function ListEvents(Optional category As String = "All", Optional status As String = "all", Optional search As String = "") As List(Of EventItem)
            Dim query As IEnumerable(Of EventItem) = Data.Events
            If Not String.IsNullOrEmpty(category) AndAlso category <> "All" Then
                query = query.Where(Function(e) String.Equals(e.Category, category, StringComparison.OrdinalIgnoreCase))
            End If
            If Not String.IsNullOrEmpty(status) AndAlso status <> "all" Then
                query = query.Where(Function(e) String.Equals(e.Status, status, StringComparison.OrdinalIgnoreCase))
            End If
            If Not String.IsNullOrWhiteSpace(search) Then
                Dim q As String = search.Trim().ToLowerInvariant()
                query = query.Where(Function(e) e.Title.ToLowerInvariant().Contains(q) OrElse
                                                e.Venue.ToLowerInvariant().Contains(q) OrElse
                                                e.OrganizerName.ToLowerInvariant().Contains(q))
            End If

            Dim rank As New Dictionary(Of String, Integer) From {
                {"ongoing", 0}, {"upcoming", 1}, {"completed", 2}, {"cancelled", 3}
            }

            Return query.OrderBy(Function(e) If(rank.ContainsKey(e.Status), rank(e.Status), 9)).
                         ThenBy(Function(e) DateTime.Parse(e.StartTime)).ToList()
        End Function

        Public Function GetRegisteredCount(eventId As String) As Integer
            Return Data.Registrations.Where(Function(r) r.EventId = eventId AndAlso r.Status = "registered").Count()
        End Function

        Public Function IsUserRegistered(eventId As String, userId As String) As Boolean
            Return Data.Registrations.Any(Function(r) r.EventId = eventId AndAlso r.UserId = userId AndAlso r.Status = "registered")
        End Function

        Public Function GetUserAttendanceStatus(eventId As String, userId As String) As String
            Dim att = Data.Attendance.FirstOrDefault(Function(a) a.EventId = eventId AndAlso a.UserId = userId)
            Return If(att IsNot Nothing, att.Status, "")
        End Function

        Public Function CreateEvent(item As EventItem, organizer As UserProfile) As EventItem
            item.Id = GenerateId("evt")
            If organizer IsNot Nothing Then
                item.OrganizerId = organizer.Id
                item.OrganizerName = organizer.Name
            End If
            If String.IsNullOrWhiteSpace(item.CheckInCode) Then
                item.CheckInCode = "ADSSU-" & Guid.NewGuid().ToString("N").Substring(0, 4).ToUpperInvariant()
            Else
                item.CheckInCode = item.CheckInCode.Trim().ToUpperInvariant()
            End If
            item.CreatedAt = IsoNow()
            item.UpdatedAt = IsoNow()
            Data.Events.Add(item)

            AddLog(item.OrganizerId, item.Id, item.Title, "organized", String.Format("Published {0} event at {1}", item.Category, item.Venue))
            For Each stu In Data.Users.Where(Function(u) u.Role = "student" AndAlso (u.Interests.Count = 0 OrElse u.Interests.Contains(item.Category)))
                AddNotification(stu.Id, item.Id, "new_event", "New " & item.Category & " Event: " & item.Title, item.OrganizerName & " scheduled this at " & item.Venue)
            Next
            Save()
            Return item
        End Function

        Public Sub UpdateEvent(updated As EventItem, actorId As String)
            Dim existing = Data.Events.FirstOrDefault(Function(e) e.Id = updated.Id)
            If existing Is Nothing Then Throw New Exception("Event not found.")

            existing.Title = updated.Title
            existing.Category = updated.Category
            existing.Venue = updated.Venue
            existing.StartTime = updated.StartTime
            existing.EndTime = updated.EndTime
            existing.Capacity = Math.Max(1, updated.Capacity)
            existing.Status = updated.Status
            existing.CheckInCode = updated.CheckInCode.Trim().ToUpperInvariant()
            existing.Description = updated.Description
            existing.Schedule = updated.Schedule
            existing.UpdatedAt = IsoNow()

            For Each reg In Data.Registrations.Where(Function(r) r.EventId = existing.Id AndAlso r.Status = "registered")
                AddNotification(reg.UserId, existing.Id, "schedule_update", "Schedule Update: " & existing.Title, String.Format("Updated venue: {0}, status: {1}", existing.Venue, existing.Status))
            Next
            AddLog(actorId, existing.Id, existing.Title, "updated_event", "Updated event schedule (" & existing.Status & ")")
            Save()
        End Sub

        Public Sub DeleteEvent(eventId As String)
            Dim evt = Data.Events.FirstOrDefault(Function(e) e.Id = eventId)
            If evt Is Nothing Then Throw New Exception("Event not found.")

            For Each reg In Data.Registrations.Where(Function(r) r.EventId = eventId AndAlso r.Status = "registered")
                AddNotification(reg.UserId, "", "schedule_update", "Event Removed: " & evt.Title, "The organizer removed this event from the schedule.")
            Next
            Data.Events.RemoveAll(Function(e) e.Id = eventId)
            Data.Registrations.RemoveAll(Function(r) r.EventId = eventId)
            Data.Attendance.RemoveAll(Function(a) a.EventId = eventId)
            Save()
        End Sub

        Public Sub RegisterForEvent(eventId As String, userId As String)
            Dim evt = Data.Events.FirstOrDefault(Function(e) e.Id = eventId)
            If evt Is Nothing Then Throw New Exception("Event not found.")
            If evt.Status = "cancelled" OrElse evt.Status = "completed" Then
                Throw New Exception("Cannot join an event that is " & evt.Status & ".")
            End If

            Dim reg = Data.Registrations.FirstOrDefault(Function(r) r.EventId = eventId AndAlso r.UserId = userId)
            If reg IsNot Nothing AndAlso reg.Status = "registered" Then
                Throw New Exception("Already registered for this event.")
            End If
            If GetRegisteredCount(eventId) >= evt.Capacity Then
                Throw New Exception("Event has reached maximum capacity.")
            End If

            If reg Is Nothing Then
                reg = New RegistrationItem With {
                    .Id = GenerateId("reg"),
                    .EventId = eventId,
                    .UserId = userId,
                    .Status = "registered",
                    .RegisteredAt = IsoNow(),
                    .UpdatedAt = IsoNow()
                }
                Data.Registrations.Add(reg)
            Else
                reg.Status = "registered"
                reg.UpdatedAt = IsoNow()
            End If

            AddNotification(userId, eventId, "registration", "Registration Confirmed: " & evt.Title, "Registered at " & evt.Venue)
            AddLog(userId, eventId, evt.Title, "joined", "Registered for " & evt.Title)
            Save()
        End Sub

        Public Sub CancelRegistration(eventId As String, userId As String)
            Dim evt = Data.Events.FirstOrDefault(Function(e) e.Id = eventId)
            If evt Is Nothing Then Throw New Exception("Event not found.")

            Dim reg = Data.Registrations.FirstOrDefault(Function(r) r.EventId = eventId AndAlso r.UserId = userId AndAlso r.Status = "registered")
            If reg Is Nothing Then Throw New Exception("Active registration not found.")

            reg.Status = "cancelled"
            reg.UpdatedAt = IsoNow()
            AddNotification(userId, eventId, "cancellation", "Registration Cancelled: " & evt.Title, "Cancelled seat for " & evt.Title)
            AddLog(userId, eventId, evt.Title, "cancelled", "Cancelled participation in " & evt.Title)
            Save()
        End Sub

        Public Function GetEventRoster(eventId As String) As List(Of RosterEntry)
            Dim regs = Data.Registrations.Where(Function(r) r.EventId = eventId AndAlso r.Status = "registered")
            Dim list As New List(Of RosterEntry)()
            For Each reg In regs
                Dim user = GetUserById(reg.UserId)
                Dim att = Data.Attendance.FirstOrDefault(Function(a) a.EventId = eventId AndAlso a.UserId = reg.UserId)
                list.Add(New RosterEntry With {
                    .UserId = reg.UserId,
                    .StudentId = If(user IsNot Nothing, user.StudentId, reg.UserId),
                    .Name = If(user IsNot Nothing, user.Name, "Unknown Student"),
                    .Course = If(user IsNot Nothing, user.Course, ""),
                    .AttendanceStatus = If(att IsNot Nothing, att.Status, "pending"),
                    .Method = If(att IsNot Nothing, att.Method, "")
                })
            Next
            Return list
        End Function

        Public Sub RecordAttendance(eventId As String, userIdOrStudentId As String, status As String, method As String, recordedBy As String, Optional checkInCode As String = Nothing)
            Dim evt = Data.Events.FirstOrDefault(Function(e) e.Id = eventId)
            If evt Is Nothing Then Throw New Exception("Event not found.")
            If evt.Status = "cancelled" Then Throw New Exception("Cannot record attendance for a cancelled event.")

            Dim cleanStatus As String = If(status, "").Trim().ToLowerInvariant()
            If cleanStatus <> "present" AndAlso cleanStatus <> "late" AndAlso cleanStatus <> "absent" Then
                Throw New Exception("Attendance status must be present, late, or absent.")
            End If

            Dim target = Data.Users.FirstOrDefault(Function(u) u.Id = userIdOrStudentId OrElse String.Equals(u.StudentId, userIdOrStudentId.Trim(), StringComparison.OrdinalIgnoreCase))
            If target Is Nothing Then Throw New Exception("Student not found in ADSSU directory.")
            If target.Role = "organizer" Then Throw New Exception("Organizer accounts cannot be marked in student attendance.")

            If method = "QR/Code" AndAlso checkInCode IsNot Nothing Then
                If Not String.Equals(checkInCode.Trim(), evt.CheckInCode, StringComparison.OrdinalIgnoreCase) Then
                    Throw New Exception("Invalid event check-in code.")
                End If
            End If

            Dim reg = Data.Registrations.FirstOrDefault(Function(r) r.EventId = eventId AndAlso r.UserId = target.Id)
            If reg Is Nothing Then
                Data.Registrations.Add(New RegistrationItem With {
                    .Id = GenerateId("reg"),
                    .EventId = eventId,
                    .UserId = target.Id,
                    .Status = "registered",
                    .RegisteredAt = IsoNow(),
                    .UpdatedAt = IsoNow()
                })
            Else
                reg.Status = "registered"
                reg.UpdatedAt = IsoNow()
            End If

            Dim att = Data.Attendance.FirstOrDefault(Function(a) a.EventId = eventId AndAlso a.UserId = target.Id)
            If att Is Nothing Then
                Data.Attendance.Add(New AttendanceRecord With {
                    .Id = GenerateId("att"),
                    .EventId = eventId,
                    .UserId = target.Id,
                    .Status = status,
                    .Method = method,
                    .RecordedBy = recordedBy,
                    .RecordedAt = IsoNow()
                })
            Else
                att.Status = status
                att.Method = method
                att.RecordedBy = recordedBy
                att.RecordedAt = IsoNow()
            End If

            AddNotification(target.Id, eventId, "attendance", "Attendance Recorded: " & evt.Title, String.Format("Marked {0} via {1}", status.ToUpperInvariant(), method))
            AddLog(target.Id, eventId, evt.Title, "attended", String.Format("Attendance marked {0} ({1})", status, method))
            Save()
        End Sub

        Public Function GetNotifications(userId As String) As List(Of NotificationItem)
            Return Data.Notifications.Where(Function(n) n.UserId = userId).
                                      OrderByDescending(Function(n) DateTime.Parse(n.CreatedAt)).ToList()
        End Function

        Public Function GenerateUpcomingReminders(userId As String) As Integer
            Dim user = GetUserById(userId)
            If user Is Nothing Then Return 0

            Dim leadHours As Double = If(user.Preferences IsNot Nothing AndAlso user.Preferences.ReminderLead = "1h", 2.0, 36.0)
            Dim created As Integer = 0

            For Each reg In Data.Registrations.Where(Function(r) r.UserId = userId AndAlso r.Status = "registered")
                Dim evt = Data.Events.FirstOrDefault(Function(e) e.Id = reg.EventId)
                If evt Is Nothing OrElse evt.Status = "cancelled" OrElse evt.Status = "completed" Then Continue For

                Dim diffHours As Double = (DateTime.Parse(evt.StartTime) - DateTime.Now).TotalHours
                If diffHours >= -2.0 AndAlso diffHours <= leadHours Then
                    Dim exists As Boolean = Data.Notifications.Any(Function(n) n.UserId = userId AndAlso n.EventId = evt.Id AndAlso n.Type = "reminder")
                    If Not exists Then
                        AddNotification(userId, evt.Id, "reminder", "Upcoming Reminder: " & evt.Title, String.Format("At {0}. Check-in code: {1}", evt.Venue, evt.CheckInCode))
                        created += 1
                    End If
                End If
            Next

            If created > 0 Then Save()
            Return created
        End Function

        Public Sub MarkNotificationRead(notificationId As String, userId As String)
            If notificationId = "all" Then
                For Each n In Data.Notifications.Where(Function(x) x.UserId = userId)
                    n.IsRead = True
                Next
            Else
                Dim item = Data.Notifications.FirstOrDefault(Function(x) x.Id = notificationId AndAlso x.UserId = userId)
                If item IsNot Nothing Then item.IsRead = True
            End If
            Save()
        End Sub

        Public Function GetHistory(userId As String, Optional actionFilter As String = "all") As HistorySummary
            Dim summary As New HistorySummary()
            Dim myRegs = Data.Registrations.Where(Function(r) r.UserId = userId AndAlso r.Status = "registered").ToList()
            Dim myAtt = Data.Attendance.Where(Function(a) a.UserId = userId AndAlso (a.Status = "present" OrElse a.Status = "late")).ToList()

            summary.TotalJoined = myRegs.Count
            summary.AttendedCount = myAtt.Count
            summary.AttendanceRate = If(summary.TotalJoined > 0, CInt(Math.Round((summary.AttendedCount * 100.0) / summary.TotalJoined)), 0)

            For Each evt In Data.Events
                Dim wasReg = Data.Registrations.Any(Function(r) r.EventId = evt.Id AndAlso r.UserId = userId)
                Dim att = Data.Attendance.FirstOrDefault(Function(a) a.EventId = evt.Id AndAlso a.UserId = userId)
                If (wasReg OrElse att IsNot Nothing) AndAlso (evt.Status = "completed" OrElse DateTime.Parse(evt.EndTime) < DateTime.Now) Then
                    Dim attLabel As String = If(att IsNot Nothing, att.Status.ToUpperInvariant(), "UNRECORDED")
                    summary.PastEvents.Add(String.Format("{0} | {1:MMM dd, yyyy} | {2} | {3}", evt.Title, DateTime.Parse(evt.StartTime), evt.Venue, attLabel))
                End If
            Next
            summary.PastEventsCount = summary.PastEvents.Count

            Dim logs = Data.ActivityLogs.Where(Function(l) l.UserId = userId)
            If Not String.IsNullOrEmpty(actionFilter) AndAlso actionFilter <> "all" Then
                logs = logs.Where(Function(l) l.Action = actionFilter)
            End If
            summary.Logs = logs.OrderByDescending(Function(l) DateTime.Parse(l.Timestamp)).ToList()
            Return summary
        End Function

        Public Sub UpdateProfile(userId As String, updated As UserProfile)
            Dim user = GetUserById(userId)
            If user Is Nothing Then Throw New Exception("User not found.")

            user.Name = updated.Name
            user.Email = updated.Email
            user.Phone = updated.Phone
            user.Department = updated.Department
            user.Course = updated.Course
            user.YearLevel = updated.YearLevel
            user.Bio = updated.Bio
            user.Interests = updated.Interests
            user.Preferences = updated.Preferences

            AddLog(user.Id, "", "Profile & Preferences", "profile_updated", "Updated student details and notification preferences")
            Save()
        End Sub

        Private Sub AddNotification(userId As String, eventId As String, type As String, title As String, message As String)
            Data.Notifications.Add(New NotificationItem With {
                .Id = GenerateId("notif"),
                .UserId = userId,
                .EventId = eventId,
                .Type = type,
                .Title = title,
                .Message = message,
                .IsRead = False,
                .CreatedAt = IsoNow()
            })
        End Sub

        Private Sub AddLog(userId As String, eventId As String, eventTitle As String, action As String, details As String)
            Data.ActivityLogs.Add(New ActivityLogItem With {
                .Id = GenerateId("act"),
                .UserId = userId,
                .EventId = eventId,
                .EventTitle = eventTitle,
                .Action = action,
                .Details = details,
                .Timestamp = IsoNow()
            })
        End Sub
    End Class

