
      // ==================== LOCAL STORAGE SYSTEM ====================
      const Storage = {
        KEYS: {
          STUDENTS: "codeacademy_students",
          COURSES: "codeacademy_courses",
          LESSONS: "codeacademy_lessons",
          QUIZZES: "codeacademy_quizzes",
          STUDENT_PROGRESS: "codeacademy_student_progress",
          NOTIFICATIONS: "codeacademy_notifications",
          STUDENT_NOTIFICATIONS: "codeacademy_student_notifications",
          CURRENT_USER: "codeacademy_current_user",
        },
        save: function (key, data) {
          try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
          } catch (e) {
            console.error("Storage save error:", e);
            return false;
          }
        },
        load: function (key, defaultValue = null) {
          try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
          } catch (e) {
            console.error("Storage load error:", e);
            return defaultValue;
          }
        },
        clear: function () {
          Object.values(this.KEYS).forEach((key) =>
            localStorage.removeItem(key),
          );
        },
      };

      // ==================== DATA STORAGE ====================
      let currentUser = null;
      let selectedIcon = "js";
      let editingCourseId = null;
      let currentCourseId = null;
      let currentLessonId = null;
      let quizQuestionCount = 0;

      let students = [];
      let courses = [];
      let lessons = [];
      let quizzes = [];
      let studentProgress = {};
      let notifications = [];
      let studentNotifications = [];

      const defaultCourses = [
        {
          id: 1,
          title: "Advanced JavaScript",
          instructor: "Dr. Ali Ahmed",
          level: "advanced",
          duration: 20,
          description: "ES6+, Async Programming, DOM manipulation",
          icon: "js",
          image: null,
          students: [],
        },
        {
          id: 2,
          title: "React.js Fundamentals",
          instructor: "Sarah Khalid",
          level: "beginner",
          duration: 15,
          description: "Components, Hooks, State Management",
          icon: "react",
          image: null,
          students: [],
        },
        {
          id: 3,
          title: "Node.js Backend",
          instructor: "Omar Fouad",
          level: "intermediate",
          duration: 25,
          description: "Express, MongoDB, REST APIs",
          icon: "node",
          image: null,
          students: [],
        },
      ];

      // ==================== DATA PERSISTENCE ====================
      function loadAllData() {
        students = Storage.load(Storage.KEYS.STUDENTS, []);
        const savedCourses = Storage.load(Storage.KEYS.COURSES, null);
        courses = savedCourses || [...defaultCourses];
        if (!savedCourses) Storage.save(Storage.KEYS.COURSES, courses);

        lessons = Storage.load(Storage.KEYS.LESSONS, []);
        quizzes = Storage.load(Storage.KEYS.QUIZZES, []);
        studentProgress = Storage.load(Storage.KEYS.STUDENT_PROGRESS, {});
        notifications = Storage.load(Storage.KEYS.NOTIFICATIONS, []);
        studentNotifications = Storage.load(
          Storage.KEYS.STUDENT_NOTIFICATIONS,
          [],
        );

        const savedUser = Storage.load(Storage.KEYS.CURRENT_USER, null);
        if (savedUser) {
          currentUser = savedUser;
          restoreSession();
        }
      }

      function saveStudents() {
        Storage.save(Storage.KEYS.STUDENTS, students);
      }
      function saveCourses() {
        Storage.save(Storage.KEYS.COURSES, courses);
      }
      function saveLessons() {
        Storage.save(Storage.KEYS.LESSONS, lessons);
      }
      function saveQuizzes() {
        Storage.save(Storage.KEYS.QUIZZES, quizzes);
      }
      function saveProgress() {
        Storage.save(Storage.KEYS.STUDENT_PROGRESS, studentProgress);
      }
      function saveNotifications() {
        Storage.save(Storage.KEYS.NOTIFICATIONS, notifications);
        Storage.save(Storage.KEYS.STUDENT_NOTIFICATIONS, studentNotifications);
      }

      function restoreSession() {
        if (!currentUser) return;
        document.getElementById("loginPage").classList.add("hidden");
        document.getElementById("mainApp").classList.remove("hidden");
        if (currentUser.role === "admin") {
          document.getElementById("adminView").classList.remove("hidden");
          document.getElementById("studentView").classList.add("hidden");
          showAdminDashboard();
        } else {
          document.getElementById("studentView").classList.remove("hidden");
          document.getElementById("adminView").classList.add("hidden");
          const freshStudent = students.find((s) => s.id === currentUser.id);
          if (freshStudent) currentUser = { ...freshStudent, role: "student" };
          showStudentDashboard();
        }
      }

      // ==================== LOGIN SYSTEM ====================
      function switchLoginType(type) {
        const studentTab = document.getElementById("studentTab");
        const adminTab = document.getElementById("adminTab");
        if (type === "student") {
          studentTab.classList.add("bg-primary", "text-white");
          studentTab.classList.remove("text-gray-400");
          adminTab.classList.remove("bg-primary", "text-white");
          adminTab.classList.add("text-gray-400");
        } else {
          adminTab.classList.add("bg-primary", "text-white");
          adminTab.classList.remove("text-gray-400");
          studentTab.classList.remove("bg-primary", "text-white");
          studentTab.classList.add("text-gray-400");
        }
      }

      function handleLogin() {
        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;
        const isAdmin = document
          .getElementById("adminTab")
          .classList.contains("bg-primary");

        if (!email || !password) {
          showToast("Please enter email and password", "error");
          return;
        }

        if (isAdmin) {
          if (email === "admin@codeacademy.com" && password === "admin123") {
            currentUser = {
              id: "admin",
              email: email,
              role: "admin",
              name: "Administrator",
            };
            Storage.save(Storage.KEYS.CURRENT_USER, currentUser);
            document.getElementById("loginPage").classList.add("hidden");
            document.getElementById("mainApp").classList.remove("hidden");
            document.getElementById("adminView").classList.remove("hidden");
            document.getElementById("studentView").classList.add("hidden");
            showAdminDashboard();
            showToast("Welcome back, Administrator!");
          } else {
            showToast("Invalid admin credentials", "error");
          }
        } else {
          const student = students.find(
            (s) => s.email === email && s.password === password,
          );
          if (student) {
            currentUser = { ...student, role: "student" };
            Storage.save(Storage.KEYS.CURRENT_USER, currentUser);
            document.getElementById("loginPage").classList.add("hidden");
            document.getElementById("mainApp").classList.remove("hidden");
            document.getElementById("studentView").classList.remove("hidden");
            document.getElementById("adminView").classList.add("hidden");
            showStudentDashboard();
            showToast(`Welcome back, ${student.name}!`);
          } else {
            showToast(
              "Invalid credentials. Contact your administrator.",
              "error",
            );
          }
        }
      }

      // ==================== STUDENT DASHBOARD ====================
      function showStudentDashboard() {
        document.getElementById("studentNameDisplay").textContent =
          currentUser.name;
        document.getElementById("studentHeaderName").textContent =
          currentUser.name;
        document.getElementById("studentAvatar").src =
          `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=6366f1&color=fff`;
        document
          .querySelectorAll("#studentView .sidebar-link")
          .forEach((link) => link.classList.remove("active"));
        document
          .querySelectorAll("#studentView .sidebar-link")[0]
          .classList.add("active");
        document
          .getElementById("studentCoursesSection")
          .classList.remove("hidden");
        document
          .getElementById("studentProgressSection")
          .classList.add("hidden");
        document
          .getElementById("studentAssignmentsSection")
          .classList.add("hidden");
        document
          .getElementById("studentCertificatesSection")
          .classList.add("hidden");
        renderStudentCourses();
        loadStudentNotifications();
      }

      function showStudentSection(section, element) {
        document
          .querySelectorAll("#studentView .sidebar-link")
          .forEach((link) => link.classList.remove("active"));
        element.classList.add("active");
        document
          .getElementById("studentCoursesSection")
          .classList.add("hidden");
        document
          .getElementById("studentProgressSection")
          .classList.add("hidden");
        document
          .getElementById("studentAssignmentsSection")
          .classList.add("hidden");
        document
          .getElementById("studentCertificatesSection")
          .classList.add("hidden");
        if (section === "courses")
          document
            .getElementById("studentCoursesSection")
            .classList.remove("hidden");
        else if (section === "progress") {
          document
            .getElementById("studentProgressSection")
            .classList.remove("hidden");
          renderStudentProgress();
        } else if (section === "assignments")
          document
            .getElementById("studentAssignmentsSection")
            .classList.remove("hidden");
        else if (section === "certificates")
          document
            .getElementById("studentCertificatesSection")
            .classList.remove("hidden");
      }

      function renderStudentCourses() {
        const container = document.getElementById("studentCoursesContainer");
        const assigned = currentUser.assignedCourses || [];

        // Update stats
        const activeCoursesEl = document.getElementById("activeCoursesNum");
        const assignedCountEl = document.getElementById("assignedCoursesCount");
        const completedLessonsEl = document.getElementById(
          "completedLessonsNum",
        );

        if (activeCoursesEl) activeCoursesEl.textContent = assigned.length;
        if (assignedCountEl)
          assignedCountEl.textContent = assigned.length + " Assigned";

        // Count completed lessons
        let totalCompleted = 0;
        if (studentProgress[currentUser.id]) {
          Object.values(studentProgress[currentUser.id]).forEach(
            (courseProgress) => {
              if (courseProgress.completedLessons) {
                totalCompleted += courseProgress.completedLessons.length;
              }
            },
          );
        }
        if (completedLessonsEl) completedLessonsEl.textContent = totalCompleted;

        if (assigned.length === 0) {
          container.innerHTML = `<div class="glass rounded-2xl p-8 text-center text-gray-400 col-span-full"><i class="fas fa-book-open text-4xl mb-4 opacity-50"></i><p>No courses assigned yet</p><p class="text-sm mt-2">Contact your administrator to get started</p></div>`;
          return;
        }

        const iconColors = {
          js: {
            bg: "from-yellow-500/20 to-orange-500/20",
            text: "text-yellow-400",
            icon: "fa-js",
          },
          python: {
            bg: "from-blue-500/20 to-indigo-500/20",
            text: "text-blue-400",
            icon: "fa-python",
          },
          react: {
            bg: "from-cyan-500/20 to-blue-500/20",
            text: "text-cyan-400",
            icon: "fa-react",
          },
          node: {
            bg: "from-green-500/20 to-emerald-500/20",
            text: "text-green-400",
            icon: "fa-node",
          },
          html: {
            bg: "from-orange-500/20 to-red-500/20",
            text: "text-orange-400",
            icon: "fa-html5",
          },
        };

        container.innerHTML = assigned
          .map((courseName) => {
            const course = courses.find((c) => c.title === courseName);
            if (!course) return "";
            const iconData = iconColors[course.icon] || iconColors.js;
            const courseLessons = lessons.filter(
              (l) => l.courseId === course.id,
            );
            const progress = getCourseProgress(course.id);
            const bgImage = course.image
              ? `background-image: url('${course.image}'); background-size: cover;`
              : "";
            const overlayClass = course.image
              ? "bg-black/60"
              : `bg-gradient-to-br ${iconData.bg}`;

            return `
                    <div class="glass rounded-2xl overflow-hidden card-hover group cursor-pointer" onclick="openCourseLearning(${course.id})">
                        <div class="h-48 ${overlayClass} relative overflow-hidden" style="${bgImage}">
                            ${!course.image ? `<div class="absolute inset-0 flex items-center justify-center"><i class="fab ${iconData.icon} text-6xl ${iconData.text}/30 group-hover:scale-110 transition-transform"></i></div>` : ""}
                            <div class="absolute top-4 right-4 bg-black/50 backdrop-blur px-3 py-1 rounded-full text-xs">${progress}% Complete</div>
                        </div>
                        <div class="p-6">
                            <h4 class="font-bold text-lg mb-2">${course.title}</h4>
                            <p class="text-gray-400 text-sm mb-4">${course.description}</p>
                            <div class="flex items-center justify-between mb-4">
                                <div class="flex items-center gap-2"><img src="https://ui-avatars.com/api/?name=${encodeURIComponent(course.instructor)}&background=8b5cf6&color=fff" class="w-6 h-6 rounded-full"><span class="text-xs text-gray-400">${course.instructor}</span></div>
                                <span class="text-xs text-gray-400">${courseLessons.length} lessons</span>
                            </div>
                            <div class="w-full bg-gray-700 rounded-full h-2 mb-4"><div class="bg-gradient-to-r from-primary to-secondary h-2 rounded-full transition-all duration-1000" style="width: ${progress}%"></div></div>
                            <button class="w-full py-2 rounded-xl border border-primary text-primary hover:bg-primary hover:text-white transition-all text-sm"><i class="fas fa-play mr-2"></i>Continue Learning</button>
                        </div>
                    </div>`;
          })
          .join("");
      }

      function getCourseProgress(courseId) {
        const progress = studentProgress[currentUser.id];
        if (!progress || !progress[courseId]) return 0;
        const courseLessons = lessons.filter((l) => l.courseId === courseId);
        if (courseLessons.length === 0) return 0;
        const completed = courseLessons.filter(
          (l) =>
            progress[courseId].completedLessons &&
            progress[courseId].completedLessons.includes(l.id),
        ).length;
        return Math.round((completed / courseLessons.length) * 100);
      }

      // ==================== COURSE LEARNING VIEW ====================
      function openCourseLearning(courseId) {
        currentCourseId = courseId;
        const course = courses.find((c) => c.id === courseId);
        if (!course) return;

        document.getElementById("studentView").classList.add("hidden");
        document
          .getElementById("courseLearningView")
          .classList.remove("hidden");
        document.getElementById("learningCourseTitle").textContent =
          course.title;

        const courseLessons = lessons
          .filter((l) => l.courseId === courseId)
          .sort((a, b) => a.order - b.order);
        const progress =
          studentProgress[currentUser.id] &&
          studentProgress[currentUser.id][courseId]
            ? studentProgress[currentUser.id][courseId]
            : { completedLessons: [], quizScores: {} };

        document.getElementById("totalLessons").textContent =
          courseLessons.length;
        document.getElementById("completedLessons").textContent =
          progress.completedLessons ? progress.completedLessons.length : 0;
        const progressPercent =
          courseLessons.length > 0
            ? Math.round(
                ((progress.completedLessons || []).length /
                  courseLessons.length) *
                  100,
              )
            : 0;
        document.getElementById("courseProgressBar").style.width =
          progressPercent + "%";

        renderLessonsList(courseLessons, progress);
        if (courseLessons.length > 0) loadLesson(courseLessons[0].id);
      }

      function renderLessonsList(courseLessons, progress) {
        const list = document.getElementById("lessonsList");
        list.innerHTML = courseLessons
          .map((lesson, index) => {
            const isCompleted =
              progress.completedLessons &&
              progress.completedLessons.includes(lesson.id);
            const prevLesson = index > 0 ? courseLessons[index - 1] : null;
            const isPrevCompleted =
              !prevLesson ||
              (progress.completedLessons &&
                progress.completedLessons.includes(prevLesson.id));
            const isLocked = !isPrevCompleted && !isCompleted;
            const hasQuiz = quizzes.some((q) => q.lessonId === lesson.id);

            let statusClass = isCompleted
              ? "lesson-completed"
              : isLocked
                ? "lesson-locked"
                : "lesson-available";
            let icon = isCompleted
              ? "fa-check-circle text-green-400"
              : isLocked
                ? "fa-lock text-gray-500"
                : "fa-play-circle text-primary";

            return `
                    <div class="p-3 rounded-xl hover:bg-white/5 cursor-pointer transition-colors ${statusClass}" onclick="${isLocked ? "" : `loadLesson(${lesson.id})`}">
                        <div class="flex items-center gap-3">
                            <i class="fas ${icon}"></i>
                            <div class="flex-1">
                                <p class="text-sm font-medium ${isLocked ? "text-gray-500" : "text-white"}">${index + 1}. ${lesson.title}</p>
                                ${hasQuiz ? '<span class="text-xs text-pink-400"><i class="fas fa-question-circle mr-1"></i>Quiz</span>' : ""}
                            </div>
                        </div>
                    </div>`;
          })
          .join("");
      }

      // ==================== LESSON SECTIONS MANAGEMENT ====================
      let currentLessonSection = "videos";

      function showLessonSection(section) {
        currentLessonSection = section;

        // Hide all sections
        document.getElementById("sectionVideos").classList.add("hidden");
        document.getElementById("sectionContent").classList.add("hidden");
        document.getElementById("sectionQuiz").classList.add("hidden");

        // Show selected section
        document
          .getElementById(
            "section" + section.charAt(0).toUpperCase() + section.slice(1),
          )
          .classList.remove("hidden");

        // Update navigation styling
        document.getElementById("navVideos").className =
          "flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors " +
          (section === "videos" ? "text-primary bg-white/5" : "text-gray-400");
        document.getElementById("navContent").className =
          "flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors " +
          (section === "content" ? "text-accent bg-white/5" : "text-gray-400");
        document.getElementById("navQuiz").className =
          "flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors " +
          (section === "quiz" ? "text-pink-400 bg-white/5" : "text-gray-400");
      }

      function loadLesson(lessonId) {
        currentLessonId = lessonId;
        const lesson = lessons.find((l) => l.id === lessonId);
        if (!lesson) {
          console.error("Lesson not found:", lessonId);
          return;
        }

        const quiz = quizzes.find((q) => q.lessonId === lessonId);
        const progress =
          studentProgress[currentUser.id] &&
          studentProgress[currentUser.id][currentCourseId]
            ? studentProgress[currentUser.id][currentCourseId]
            : { completedLessons: [], quizScores: {}, quizAttempts: {} };
        const isCompleted =
          progress.completedLessons &&
          progress.completedLessons.includes(lessonId);
        const quizAttempts =
          progress.quizAttempts && progress.quizAttempts[lessonId]
            ? progress.quizAttempts[lessonId]
            : 0;

        // Check what content exists
        const videos =
          lesson.videos || (lesson.video ? [{ url: lesson.video }] : []);
        const contentBlocks =
          lesson.contentBlocks ||
          (lesson.content ? [{ type: "text", content: lesson.content }] : []);
        const hasVideos = videos.length > 0;
        const hasContent = contentBlocks.length > 0;
        const hasQuiz = !!quiz;

        // Update badges
        const videoBadge = document.getElementById("videoCountBadge");
        const contentBadge = document.getElementById("contentCountBadge");
        const quizBadge = document.getElementById("quizStatusBadge");

        if (videoBadge) videoBadge.textContent = videos.length;
        if (contentBadge) contentBadge.textContent = contentBlocks.length;
        if (quizBadge) {
          if (!quiz) {
            quizBadge.textContent = "None";
            quizBadge.className =
              "ml-auto text-xs bg-gray-700 text-gray-400 px-2 py-0.5 rounded-full";
          } else if (quizAttempts > 0) {
            quizBadge.textContent = "Done";
            quizBadge.className =
              "ml-auto text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full";
          } else {
            quizBadge.textContent = "Quiz";
            quizBadge.className =
              "ml-auto text-xs bg-pink-500/20 text-pink-400 px-2 py-0.5 rounded-full";
          }
        }

        // Hide/show nav items based on content availability
        const navVideos = document.getElementById("navVideos");
        const navContent = document.getElementById("navContent");
        const navQuiz = document.getElementById("navQuiz");

        if (navVideos) navVideos.style.display = hasVideos ? "flex" : "none";
        if (navContent) navContent.style.display = hasContent ? "flex" : "none";
        if (navQuiz) navQuiz.style.display = hasQuiz ? "flex" : "none";

        // Render Videos Section
        renderVideosSection(videos, lesson.title, isCompleted);

        // Render Content Section
        renderContentSection(contentBlocks, lesson.title);

        // Render Quiz Section
        renderQuizSection(
          quiz,
          lessonId,
          isCompleted,
          false,
          progress,
          quizAttempts,
        );

        // Show first available section
        if (hasVideos) {
          showLessonSection("videos");
        } else if (hasContent) {
          showLessonSection("content");
        } else if (hasQuiz) {
          showLessonSection("quiz");
        }
      }

      function renderVideosSection(videos, lessonTitle, isCompleted) {
        const container = document.getElementById("lessonVideosContainer");
        const progressEl = document.getElementById("videoProgress");

        if (!videos || videos.length === 0) {
          container.innerHTML =
            '<div class="text-center py-12 text-gray-400"><i class="fas fa-video-slash text-4xl mb-4 opacity-50"></i><p>No videos for this lesson</p></div>';
          if (progressEl) progressEl.textContent = "0 videos";
          return;
        }

        if (progressEl)
          progressEl.textContent =
            videos.length + " video" + (videos.length > 1 ? "s" : "");

        container.innerHTML = videos
          .map((video, idx) => {
            let videoUrl = typeof video === "string" ? video : video.url;
            let videoLink = typeof video === "object" ? video.link : null;

            // Convert YouTube URLs
            let embedUrl = videoUrl;
            if (videoUrl.includes("youtube.com/watch?v=")) {
              const videoId = videoUrl.split("v=")[1].split("&")[0];
              embedUrl = "https://www.youtube.com/embed/" + videoId;
            } else if (videoUrl.includes("youtu.be/")) {
              const videoId = videoUrl.split("youtu.be/")[1].split("?")[0];
              embedUrl = "https://www.youtube.com/embed/" + videoId;
            }

            return `
                    <div class="glass rounded-2xl overflow-hidden mb-6">
                        <div class="flex items-center justify-between px-4 py-3 bg-gray-800/50 border-b border-gray-700">
                            <div class="flex items-center gap-3">
                                <span class="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-bold">${idx + 1}</span>
                                <span class="font-medium">Video ${idx + 1}</span>
                            </div>
                            ${videoLink ? `<a href="${videoLink}" target="_blank" class="text-sm text-primary hover:text-white transition-colors"><i class="fas fa-external-link-alt mr-1"></i>Related Link</a>` : ""}
                        </div>
                        <div class="video-container bg-black">
                            <iframe src="${embedUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                        </div>
                    </div>`;
          })
          .join("");
      }

      function renderContentSection(contentBlocks, lessonTitle) {
        const container = document.getElementById("lessonContentContainer");

        if (!contentBlocks || contentBlocks.length === 0) {
          container.innerHTML =
            '<div class="text-center py-12 text-gray-400"><i class="fas fa-file-alt text-4xl mb-4 opacity-50"></i><p>No content for this lesson</p></div>';
          return;
        }

        container.innerHTML = contentBlocks
          .map((block, idx) => {
            if (!block || !block.content) return "";

            let blockHtml = '<div class="glass rounded-2xl p-6 mb-6">';
            blockHtml += '<div class="flex items-center justify-between mb-4">';
            blockHtml += '<div class="flex items-center gap-3">';
            blockHtml +=
              '<span class="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent text-sm font-bold">' +
              (idx + 1) +
              "</span>";

            if (block.type === "code") {
              blockHtml +=
                '<i class="fas fa-code text-accent"></i><h3 class="text-lg font-bold">Code Example</h3>';
              blockHtml += "</div></div>";
              blockHtml +=
                '<pre class="bg-black/50 rounded-xl p-4 overflow-x-auto"><code class="font-mono text-sm text-green-400">' +
                escapeHtml(block.content) +
                "</code></pre>";
            } else if (block.type === "image") {
              blockHtml +=
                '<i class="fas fa-image text-pink-400"></i><h3 class="text-lg font-bold">Image</h3>';
              blockHtml += "</div></div>";
              blockHtml +=
                '<img src="' +
                block.content +
                '" class="rounded-xl max-w-full" alt="Lesson image">';
            } else {
              blockHtml +=
                '<i class="fas fa-align-left text-primary"></i><h3 class="text-lg font-bold">Content</h3>';
              blockHtml += "</div></div>";
              blockHtml +=
                '<div class="prose prose-invert max-w-none text-gray-300 leading-relaxed">' +
                block.content +
                "</div>";
            }

            if (block.link) {
              blockHtml += '<div class="mt-4 pt-4 border-t border-gray-700">';
              blockHtml +=
                '<a href="' +
                block.link +
                '" target="_blank" class="inline-flex items-center gap-2 text-primary hover:text-white transition-colors">';
              blockHtml +=
                '<i class="fas fa-external-link-alt"></i><span>Related Link</span></a>';
              blockHtml += "</div>";
            }

            blockHtml += "</div>";
            return blockHtml;
          })
          .join("");
      }

      function renderQuizSection(
        quiz,
        lessonId,
        isCompleted,
        hasPassedQuiz,
        progress,
        quizAttempts,
      ) {
        const container = document.getElementById("lessonQuizContainer");
        const statsEl = document.getElementById("quizStats");

        if (!quiz) {
          container.innerHTML =
            '<div class="text-center py-12 text-gray-400"><i class="fas fa-question-circle text-4xl mb-4 opacity-50"></i><p>No quiz for this lesson</p></div>';
          if (statsEl) statsEl.innerHTML = "";
          return;
        }

        // Update stats bar
        if (statsEl) {
          let statsHtml = "";
          if (quizAttempts > 0) {
            statsHtml +=
              '<div class="glass px-3 py-1 rounded-lg text-sm"><i class="fas fa-redo mr-1 text-yellow-400"></i>Attempts: <span class="text-yellow-400 font-bold">' +
              quizAttempts +
              "</span></div>";
          }
          if (hasPassedQuiz) {
            statsHtml +=
              '<div class="glass px-3 py-1 rounded-lg text-sm"><i class="fas fa-trophy mr-1 text-yellow-400"></i>Score: <span class="text-green-400 font-bold">' +
              progress.quizScores[lessonId] +
              "%</span></div>";
          } else if (quizAttempts > 0) {
            statsHtml +=
              '<div class="glass px-3 py-1 rounded-lg text-sm"><i class="fas fa-times mr-1 text-red-400"></i>Last: <span class="text-red-400 font-bold">' +
              progress.quizScores[lessonId] +
              "%</span></div>";
          }
          statsHtml +=
            '<div class="glass px-3 py-1 rounded-lg text-sm"><i class="fas fa-bullseye mr-1 text-primary"></i>Pass: <span class="text-primary font-bold">' +
            (quiz.passingScore || 70) +
            "%</span></div>";
          statsEl.innerHTML = statsHtml;
        }

        if (hasPassedQuiz) {
          container.innerHTML = `
                    <div class="glass rounded-2xl p-8 text-center border border-green-500/20">
                        <div class="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                            <i class="fas fa-check-circle text-green-400 text-4xl"></i>
                        </div>
                        <h3 class="text-2xl font-bold text-green-400 mb-2">Quiz Passed!</h3>
                        <p class="text-gray-400 mb-2">You scored <span class="text-green-400 font-bold">${progress.quizScores[lessonId]}%</span></p>
                        <p class="text-sm text-gray-500 mb-4">${quizAttempts > 1 ? "Completed in " + quizAttempts + " attempts" : "Completed on first attempt"}</p>
                        ${!isCompleted ? `<button onclick="markLessonComplete(${lessonId})" class="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:opacity-90 transition-opacity"><i class="fas fa-check mr-2"></i>Mark Lesson Complete</button>` : '<span class="px-4 py-2 bg-green-500/20 text-green-400 rounded-xl"><i class="fas fa-check mr-2"></i>Lesson Completed</span>'}
                    </div>`;
        } else {
          container.innerHTML = renderQuiz(quiz, lessonId, quizAttempts);
        }
      }

      function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
      }

      function renderQuiz(quiz, lessonId, attempts) {
        const timeLimit = quiz.timeLimit || 10; // minutes
        return `
                <div class="glass rounded-2xl p-6 mb-6 border border-pink-500/20" id="activeQuizContainer">
                    <div class="flex items-center justify-between mb-4">
                        <div>
                            <h3 class="text-xl font-bold text-pink-400"><i class="fas fa-question-circle mr-2"></i>Lesson Quiz</h3>
                            <p class="text-sm text-gray-400 mt-1">Pass this quiz (${quiz.passingScore || 70}%) to unlock the next lesson</p>
                        </div>
                        <div class="text-center">
                            <div class="text-2xl font-bold text-yellow-400" id="quizTimer">${timeLimit}:00</div>
                            <div class="text-xs text-gray-500">Time Remaining</div>
                        </div>
                    </div>
                    ${attempts > 0 ? `<div class="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 mb-4"><p class="text-sm text-yellow-400"><i class="fas fa-exclamation-triangle mr-2"></i>Attempt ${attempts + 1} - Previous attempts: ${attempts}</p></div>` : ""}
                    <div id="quizQuestions" class="space-y-6">
                        ${quiz.questions
                          .map(
                            (q, qIdx) => `
                            <div class="quiz-question" data-question="${qIdx}">
                                <p class="font-medium mb-3">${qIdx + 1}. ${q.question}</p>
                                <div class="space-y-2">
                                    ${q.options
                                      .map(
                                        (opt, oIdx) => `
                                        <div class="quiz-option p-3 rounded-xl border border-gray-700 cursor-pointer" onclick="selectAnswer(${qIdx}, ${oIdx}, this)">
                                            <div class="flex items-center gap-3">
                                                <div class="w-6 h-6 rounded-full border-2 border-gray-600 flex items-center justify-center text-xs option-circle">${String.fromCharCode(65 + oIdx)}</div>
                                                <span>${opt}</span>
                                            </div>
                                        </div>
                                    `,
                                      )
                                      .join("")}
                                </div>
                            </div>
                        `,
                          )
                          .join("")}
                    </div>
                    <button onclick="submitQuiz(${lessonId})" class="mt-6 w-full py-3 bg-gradient-to-r from-pink-500 to-primary text-white rounded-xl hover:opacity-90 transition-opacity font-bold">
                        <i class="fas fa-paper-plane mr-2"></i>Submit Quiz
                    </button>
                </div>`;
      }

      let selectedAnswers = {};

      function selectAnswer(questionIdx, optionIdx, element) {
        selectedAnswers[questionIdx] = optionIdx;
        const questionDiv = element.closest(".quiz-question");
        questionDiv
          .querySelectorAll(".quiz-option")
          .forEach((opt) => opt.classList.remove("selected"));
        element.classList.add("selected");
      }

      function submitQuiz(lessonId) {
        const quiz = quizzes.find((q) => q.lessonId === lessonId);
        if (!quiz) return;

        let correct = 0;
        quiz.questions.forEach((q, idx) => {
          if (selectedAnswers[idx] === q.correct) correct++;
        });

        const score = Math.round((correct / quiz.questions.length) * 100);
        const passed = score >= (quiz.passingScore || 70);

        // Show results
        const container = document.getElementById("quizQuestions");
        container.innerHTML = quiz.questions
          .map((q, qIdx) => {
            const isCorrect = selectedAnswers[qIdx] === q.correct;
            return `
                    <div class="mb-4">
                        <p class="font-medium mb-2">${qIdx + 1}. ${q.question}</p>
                        <div class="space-y-2">
                            ${q.options
                              .map((opt, oIdx) => {
                                let className = "p-3 rounded-xl border ";
                                if (oIdx === q.correct)
                                  className +=
                                    "border-green-500 bg-green-500/10 text-green-400";
                                else if (
                                  oIdx === selectedAnswers[qIdx] &&
                                  !isCorrect
                                )
                                  className +=
                                    "border-red-500 bg-red-500/10 text-red-400";
                                else
                                  className += "border-gray-700 text-gray-500";
                                return `<div class="${className}"><div class="flex items-center gap-3"><div class="w-6 h-6 rounded-full border-2 ${oIdx === q.correct ? "border-green-500" : oIdx === selectedAnswers[qIdx] && !isCorrect ? "border-red-500" : "border-gray-600"} flex items-center justify-center text-xs">${String.fromCharCode(65 + oIdx)}</div><span>${opt}</span>${oIdx === q.correct ? '<i class="fas fa-check text-green-400 ml-auto"></i>' : oIdx === selectedAnswers[qIdx] && !isCorrect ? '<i class="fas fa-times text-red-400 ml-auto"></i>' : ""}</div></div>`;
                              })
                              .join("")}
                        </div>
                    </div>`;
          })
          .join("");

        // Save score
        if (!studentProgress[currentUser.id])
          studentProgress[currentUser.id] = {};
        if (!studentProgress[currentUser.id][currentCourseId])
          studentProgress[currentUser.id][currentCourseId] = {
            completedLessons: [],
            quizScores: {},
          };
        studentProgress[currentUser.id][currentCourseId].quizScores[lessonId] =
          score;
        saveProgress();

        const resultDiv = document.createElement("div");
        resultDiv.className = `glass rounded-2xl p-6 mb-6 ${passed ? "border border-green-500/20" : "border border-red-500/20"}`;
        resultDiv.innerHTML = `
                <h3 class="text-xl font-bold mb-2 ${passed ? "text-green-400" : "text-red-400"}">
                    <i class="fas ${passed ? "fa-check-circle" : "fa-times-circle"} mr-2"></i>
                    ${passed ? "Congratulations! You Passed!" : "Quiz Failed"}
                </h3>
                <p class="text-gray-400">Your score: ${score}% (${correct}/${quiz.questions.length} correct)</p>
                ${
                  passed
                    ? `<button onclick="markLessonComplete(${lessonId})" class="mt-4 px-6 py-2 bg-green-500/20 text-green-400 rounded-xl hover:bg-green-500/30 transition-colors"><i class="fas fa-arrow-right mr-2"></i>Continue to Next Lesson</button>`
                    : `<button onclick="loadLesson(${lessonId})" class="mt-4 px-6 py-2 bg-red-500/20 text-red-400 rounded-xl hover:bg-red-500/30 transition-colors"><i class="fas fa-redo mr-2"></i>Retry Quiz</button>`
                }
            `;

        const quizContainer = document.getElementById("activeQuizContainer");
        quizContainer.innerHTML = "";
        quizContainer.appendChild(resultDiv);

        selectedAnswers = {};
      }

      function markLessonComplete(lessonId) {
        if (!studentProgress[currentUser.id])
          studentProgress[currentUser.id] = {};
        if (!studentProgress[currentUser.id][currentCourseId])
          studentProgress[currentUser.id][currentCourseId] = {
            completedLessons: [],
            quizScores: {},
          };

        if (
          !studentProgress[currentUser.id][
            currentCourseId
          ].completedLessons.includes(lessonId)
        ) {
          studentProgress[currentUser.id][
            currentCourseId
          ].completedLessons.push(lessonId);
          saveProgress();
        }

        showToast("Lesson completed! Next lesson unlocked.");

        // Check if course completed
        const courseLessons = lessons.filter(
          (l) => l.courseId === currentCourseId,
        );
        const completed =
          studentProgress[currentUser.id][currentCourseId].completedLessons
            .length;
        if (completed === courseLessons.length) {
          showToast("🎉 Course completed! Certificate earned!");
          // Add certificate logic here
        }

        openCourseLearning(currentCourseId);
      }

      function backToStudentDashboard() {
        document.getElementById("courseLearningView").classList.add("hidden");
        document.getElementById("studentView").classList.remove("hidden");
        currentCourseId = null;
        currentLessonId = null;
        showStudentDashboard();
      }

      function renderStudentProgress() {
        const container = document.getElementById("studentProgressContainer");
        const assigned = currentUser.assignedCourses || [];

        if (assigned.length === 0) {
          container.innerHTML =
            '<p class="text-gray-400 text-center">No courses assigned yet</p>';
          return;
        }

        container.innerHTML = assigned
          .map((courseName) => {
            const course = courses.find((c) => c.title === courseName);
            if (!course) return "";
            const progress = getCourseProgress(course.id);
            const courseLessons = lessons.filter(
              (l) => l.courseId === course.id,
            );
            const completedCount = courseLessons.filter((l) => {
              const prog =
                studentProgress[currentUser.id] &&
                studentProgress[currentUser.id][course.id];
              return (
                prog &&
                prog.completedLessons &&
                prog.completedLessons.includes(l.id)
              );
            }).length;

            return `
                    <div class="flex items-center gap-4 mb-4">
                        <div class="flex-1">
                            <div class="flex justify-between mb-2">
                                <span class="font-medium">${course.title}</span>
                                <span class="text-primary">${progress}%</span>
                            </div>
                            <div class="w-full bg-gray-700 rounded-full h-3">
                                <div class="bg-gradient-to-r from-primary to-secondary h-3 rounded-full" style="width: ${progress}%"></div>
                            </div>
                            <p class="text-xs text-gray-500 mt-1">${completedCount}/${courseLessons.length} lessons completed</p>
                        </div>
                    </div>`;
          })
          .join("");
      }

      // ==================== NOTIFICATIONS SYSTEM ====================
      function toggleNotifications() {
        const panel = document.getElementById("notificationsPanel");
        panel.classList.toggle("hidden");
        if (!panel.classList.contains("hidden")) loadStudentNotifications();
      }

      function toggleAdminNotifications() {
        const panel = document.getElementById("adminNotificationsPanel");
        panel.classList.toggle("hidden");
        if (!panel.classList.contains("hidden")) loadAdminNotifications();
      }

      function loadStudentNotifications() {
        const userNotifs = studentNotifications.filter(
          (n) => n.studentId === currentUser.id || n.target === "all",
        );
        const list = document.getElementById("notificationsList");
        const badge = document.getElementById("notifBadge");
        const unread = userNotifs.filter((n) => !n.read).length;

        if (unread > 0) {
          badge.textContent = unread;
          badge.classList.remove("hidden");
        } else {
          badge.classList.add("hidden");
        }

        if (userNotifs.length === 0) {
          list.innerHTML =
            '<p class="text-gray-500 text-center py-8">No notifications</p>';
          return;
        }

        list.innerHTML = userNotifs
          .map(
            (n, idx) => `
                <div class="notification-item p-4 border-b border-gray-800 ${!n.read ? "notification-unread bg-white/5" : ""}" onclick="markRead(${studentNotifications.findIndex((sn) => sn.id === n.id)})">
                    <div class="flex items-start gap-3">
                        <div class="w-8 h-8 rounded-full ${n.type === "assignment" ? "bg-primary/20" : "bg-accent/20"} flex items-center justify-center flex-shrink-0">
                            <i class="fas ${n.type === "assignment" ? "fa-book" : "fa-bell"} ${n.type === "assignment" ? "text-primary" : "text-accent"} text-sm"></i>
                        </div>
                        <div class="flex-1">
                            <p class="font-medium text-sm ${!n.read ? "text-white" : "text-gray-400"}">${n.title}</p>
                            <p class="text-xs text-gray-500 mt-1">${n.message}</p>
                            <p class="text-xs text-gray-600 mt-2">${new Date(n.date).toLocaleDateString()}</p>
                        </div>
                        ${!n.read ? '<div class="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-2"></div>' : ""}
                    </div>
                </div>`,
          )
          .join("");
      }

      function markRead(idx) {
        if (studentNotifications[idx]) {
          studentNotifications[idx].read = true;
          saveNotifications();
          loadStudentNotifications();
        }
      }

      function markAllRead() {
        studentNotifications.forEach((n) => {
          if (n.studentId === currentUser.id || n.target === "all")
            n.read = true;
        });
        saveNotifications();
        loadStudentNotifications();
        showToast("All notifications marked as read");
      }

      function loadAdminNotifications() {
        const list = document.getElementById("adminNotificationsList");
        const badge = document.getElementById("adminNotifBadge");
        const countEl = document.getElementById("adminNotifCount");
        const unread = notifications.filter((n) => !n.read).length;
        countEl.textContent = unread;
        if (unread > 0) {
          badge.textContent = unread;
          badge.classList.remove("hidden");
        } else {
          badge.classList.add("hidden");
        }

        if (notifications.length === 0) {
          list.innerHTML =
            '<p class="text-gray-500 text-center py-8">No system notifications</p>';
          return;
        }

        list.innerHTML = notifications
          .map(
            (n, idx) => `
                <div class="notification-item p-4 border-b border-gray-800 ${!n.read ? "notification-unread" : ""}" onclick="markAdminRead(${idx})">
                    <div class="flex items-start gap-3">
                        <div class="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0"><i class="fas fa-cog text-secondary text-sm"></i></div>
                        <div class="flex-1">
                            <p class="font-medium text-sm ${!n.read ? "text-white" : "text-gray-400"}">${n.title}</p>
                            <p class="text-xs text-gray-500 mt-1">${n.message}</p>
                        </div>
                    </div>
                </div>`,
          )
          .join("");
      }

      function markAdminRead(idx) {
        if (notifications[idx]) {
          notifications[idx].read = true;
          saveNotifications();
          loadAdminNotifications();
        }
      }
      function markAllAdminRead() {
        notifications.forEach((n) => (n.read = true));
        saveNotifications();
        loadAdminNotifications();
      }

      function updateNotifTarget() {
        const select = document.getElementById("notifTarget");
        if (!select) return;
        select.innerHTML = '<option value="all">All Students</option>';
        students.forEach((s) => {
          select.innerHTML += `<option value="${s.id}">${s.name}</option>`;
        });
      }

      function sendNotification(event) {
        event.preventDefault();
        const title = document.getElementById("notifTitle").value;
        const message = document.getElementById("notifMessage").value;
        const target = document.getElementById("notifTarget").value;
        const newNotif = {
          id: Date.now(),
          title,
          message,
          target,
          date: new Date().toISOString(),
          read: false,
          type: "general",
        };

        if (target === "all") {
          students.forEach((s) => {
            studentNotifications.push({
              ...newNotif,
              id: Date.now() + Math.random(),
              studentId: s.id,
              target: "all",
            });
          });
        }
        notifications.push(newNotif);
        saveNotifications();
        loadAdminNotifications();
        showToast("Notification sent successfully!");
        event.target.reset();
      }

      // ==================== ADMIN DASHBOARD ====================
      function showAdminDashboard() {
        document.getElementById("adminView").classList.remove("hidden");
        document.getElementById("studentView").classList.add("hidden");
        document
          .querySelectorAll("#adminView .sidebar-link")
          .forEach((link) => link.classList.remove("active"));
        document
          .querySelectorAll("#adminView .sidebar-link")[0]
          .classList.add("active");
        document
          .getElementById("adminStudentsSection")
          .classList.remove("hidden");
        document.getElementById("adminCoursesSection").classList.add("hidden");
        document.getElementById("adminLessonsSection").classList.add("hidden");
        document
          .getElementById("adminAssignmentsSection")
          .classList.add("hidden");
        document
          .getElementById("adminNotificationsSection")
          .classList.add("hidden");
        updateAdminStats();
        renderStudentsTable();
        renderAdminCourses();
        renderAdminLessons();
        renderAssignmentsTable();
        loadAdminNotifications();
        updateAssignModal();
        updateLessonCourseSelect();
      }

      function updateAdminStats() {
        document.getElementById("totalStudents").textContent = students.length;
        document.getElementById("totalCourses").textContent = courses.length;
        document.getElementById("adminStudentCount").textContent =
          students.length;
        document.getElementById("adminCourseCount").textContent =
          courses.length;
        document.getElementById("totalLessonsAdmin").textContent =
          lessons.length;
        document.getElementById("totalQuizzesAdmin").textContent =
          quizzes.length;

        let totalAssignments = 0;
        students.forEach((s) => {
          totalAssignments += (s.assignedCourses || []).length;
        });
        const totalAssignmentsEl = document.getElementById("totalAssignments");
        if (totalAssignmentsEl)
          totalAssignmentsEl.textContent = totalAssignments;
      }

      function showAdminSection(section, element) {
        document
          .querySelectorAll("#adminView .sidebar-link")
          .forEach((link) => link.classList.remove("active"));
        element.classList.add("active");
        document.getElementById("adminStudentsSection").classList.add("hidden");
        document.getElementById("adminCoursesSection").classList.add("hidden");
        document.getElementById("adminLessonsSection").classList.add("hidden");
        document
          .getElementById("adminAssignmentsSection")
          .classList.add("hidden");
        document
          .getElementById("adminNotificationsSection")
          .classList.add("hidden");

        if (section === "students" || section === "dashboard")
          document
            .getElementById("adminStudentsSection")
            .classList.remove("hidden");
        else if (section === "courses")
          document
            .getElementById("adminCoursesSection")
            .classList.remove("hidden");
        else if (section === "lessons")
          document
            .getElementById("adminLessonsSection")
            .classList.remove("hidden");
        else if (section === "assignments")
          document
            .getElementById("adminAssignmentsSection")
            .classList.remove("hidden");
        else if (section === "notifications")
          document
            .getElementById("adminNotificationsSection")
            .classList.remove("hidden");
      }

      // ==================== STUDENTS MANAGEMENT ====================
      function renderStudentsTable() {
        const tbody = document.getElementById("studentsTable");
        const noMsg = document.getElementById("noStudentsMsg");
        if (students.length === 0) {
          tbody.innerHTML = "";
          noMsg.classList.remove("hidden");
          return;
        }
        noMsg.classList.add("hidden");
        tbody.innerHTML = students
          .map((student, index) => {
            const assignedCount = (student.assignedCourses || []).length;
            const progress =
              assignedCount > 0 ? Math.floor(Math.random() * 40) + 30 : 0;
            return `
                    <tr class="border-b border-gray-800 hover:bg-white/5 transition-colors fade-in">
                        <td class="py-4 pl-4"><div class="flex items-center gap-3"><img src="https://ui-avatars.com/api/?name=${encodeURIComponent(student.name)}&background=6366f1&color=fff" class="w-10 h-10 rounded-full"><div><p class="font-medium">${student.name}</p><p class="text-xs text-gray-500">ID: STU-${String(student.id).padStart(3, "0")}</p></div></div></td>
                        <td class="py-4">${student.email}</td>
                        <td class="py-4"><span class="px-3 py-1 rounded-full text-xs ${assignedCount > 0 ? "bg-primary/20 text-primary" : "bg-gray-700 text-gray-400"}">${assignedCount} courses</span></td>
                        <td class="py-4"><div class="w-32 bg-gray-700 rounded-full h-2"><div class="bg-gradient-to-r from-primary to-secondary h-2 rounded-full" style="width: ${progress}%"></div></div></td>
                        <td class="py-4"><span class="px-3 py-1 rounded-full text-xs bg-green-500/20 text-green-400">Active</span></td>
                        <td class="py-4 pr-4">
                            <button onclick="openEditStudent(${index})" class="text-gray-400 hover:text-blue-400 transition-colors mx-1" title="Edit"><i class="fas fa-edit"></i></button>
                            <button onclick="deleteStudent(${index})" class="text-gray-400 hover:text-red-400 transition-colors mx-1" title="Delete"><i class="fas fa-trash"></i></button>
                        </td>
                    </tr>`;
          })
          .join("");
      }

      function searchStudents() {
        const query = document
          .getElementById("searchStudents")
          .value.toLowerCase();
        document.querySelectorAll("#studentsTable tr").forEach((row) => {
          row.style.display = row.textContent.toLowerCase().includes(query)
            ? ""
            : "none";
        });
      }

      function createStudent(event) {
        event.preventDefault();
        const name = document.getElementById("newStudentName").value;
        const email = document.getElementById("newStudentEmail").value;
        const password = document.getElementById("newStudentPassword").value;
        const phone = document.getElementById("newStudentPhone").value;
        if (students.find((s) => s.email === email)) {
          showToast("A student with this email already exists", "error");
          return;
        }

        const newStudent = {
          id: Date.now(),
          name,
          email,
          password,
          phone,
          assignedCourses: [],
          createdAt: new Date().toISOString(),
        };
        students.push(newStudent);
        saveStudents();
        updateAdminStats();
        renderStudentsTable();
        notifications.push({
          id: Date.now(),
          title: "New Student Created",
          message: `Student ${name} has been added`,
          read: false,
          date: new Date().toISOString(),
        });
        saveNotifications();
        loadAdminNotifications();
        closeModal("createStudentModal");
        showToast(`Student "${name}" created successfully!`);
        event.target.reset();
      }

      function openEditStudent(index) {
        const student = students[index];
        document.getElementById("editStudentIndex").value = index;
        document.getElementById("editStudentName").value = student.name;
        document.getElementById("editStudentEmail").value = student.email;
        document.getElementById("editStudentPhone").value = student.phone || "";
        document.getElementById("editStudentPassword").value = "";
        openModal("editStudentModal");
      }

      function updateStudent(event) {
        event.preventDefault();
        const index = parseInt(
          document.getElementById("editStudentIndex").value,
        );
        const student = students[index];
        student.name = document.getElementById("editStudentName").value;
        student.email = document.getElementById("editStudentEmail").value;
        student.phone = document.getElementById("editStudentPhone").value;
        const newPassword = document.getElementById(
          "editStudentPassword",
        ).value;
        if (newPassword) student.password = newPassword;
        saveStudents();
        updateAdminStats();
        renderStudentsTable();
        updateAssignModal();
        updateNotifTarget();
        closeModal("editStudentModal");
        showToast("Student updated successfully!");
      }

      function deleteStudent(index) {
        if (confirm(`Delete student "${students[index].name}"?`)) {
          const name = students[index].name;
          students.splice(index, 1);
          saveStudents();
          updateAdminStats();
          renderStudentsTable();
          updateAssignModal();
          updateNotifTarget();
          renderAssignmentsTable();
          showToast(`Student "${name}" deleted`);
        }
      }

      // ==================== COURSES MANAGEMENT ====================
      function previewImage(input, type) {
        const file = input.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = function (e) {
            const previewId =
              type === "add" ? "courseImagePreview" : "editCourseImagePreview";
            const nameId = type === "add" ? "courseImageName" : null;
            const preview = document.getElementById(previewId);
            preview.src = e.target.result;
            preview.classList.add("active");
            if (nameId) document.getElementById(nameId).textContent = file.name;
          };
          reader.readAsDataURL(file);
        }
      }

      function addCourse(event) {
        event.preventDefault();
        const title = document.getElementById("courseTitle").value;
        const instructor = document.getElementById("courseInstructor").value;
        const level = document.getElementById("courseLevel").value;
        const duration = document.getElementById("courseDuration").value;
        const description = document.getElementById("courseDesc").value;
        const imagePreview = document.getElementById("courseImagePreview");
        const image = imagePreview.classList.contains("active")
          ? imagePreview.src
          : null;

        const newCourse = {
          id: Date.now(),
          title,
          instructor,
          level,
          duration: parseInt(duration),
          description,
          icon: selectedIcon,
          image,
          students: [],
        };
        courses.push(newCourse);
        saveCourses();
        updateAdminStats();
        renderAdminCourses();
        updateLessonCourseSelect();
        updateAssignModal();
        closeModal("addCourseModal");
        showToast(`Course "${title}" added!`);
        event.target.reset();
        document
          .getElementById("courseImagePreview")
          .classList.remove("active");
        document.getElementById("courseImageName").textContent =
          "No image selected";
      }

      function renderAdminCourses() {
        const grid = document.getElementById("adminCoursesGrid");
        const iconColors = {
          js: {
            bg: "from-yellow-500/20 to-orange-500/20",
            text: "text-yellow-400",
            icon: "fa-js",
          },
          python: {
            bg: "from-blue-500/20 to-indigo-500/20",
            text: "text-blue-400",
            icon: "fa-python",
          },
          react: {
            bg: "from-cyan-500/20 to-blue-500/20",
            text: "text-cyan-400",
            icon: "fa-react",
          },
          node: {
            bg: "from-green-500/20 to-emerald-500/20",
            text: "text-green-400",
            icon: "fa-node",
          },
          html: {
            bg: "from-orange-500/20 to-red-500/20",
            text: "text-orange-400",
            icon: "fa-html5",
          },
        };

        grid.innerHTML = courses
          .map((course) => {
            const iconData = iconColors[course.icon] || iconColors.js;
            const levelClass =
              course.level === "beginner"
                ? "bg-gray-700 text-gray-400"
                : course.level === "intermediate"
                  ? "bg-yellow-500/20 text-yellow-400"
                  : "bg-red-500/20 text-red-400";
            const bgStyle = course.image
              ? `background-image: url('${course.image}'); background-size: cover;`
              : "";
            const overlayClass = course.image
              ? "bg-black/60"
              : `bg-gradient-to-br ${iconData.bg}`;
            const lessonCount = lessons.filter(
              (l) => l.courseId === course.id,
            ).length;

            return `
                    <div class="glass rounded-2xl overflow-hidden card-hover group relative">
                        <div class="h-40 ${overlayClass} relative overflow-hidden flex items-center justify-center" style="${bgStyle}">
                            ${!course.image ? `<i class="fab ${iconData.icon} text-6xl ${iconData.text}/30"></i>` : ""}
                            <div class="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onclick="openEditCourse(${course.id})" class="w-8 h-8 rounded-lg bg-black/50 backdrop-blur flex items-center justify-center hover:bg-primary/50 transition-colors"><i class="fas fa-edit text-white text-xs"></i></button>
                                <button onclick="deleteCourse(${course.id})" class="w-8 h-8 rounded-lg bg-black/50 backdrop-blur flex items-center justify-center hover:bg-red-500/50 transition-colors"><i class="fas fa-trash text-white text-xs"></i></button>
                            </div>
                        </div>
                        <div class="p-5">
                            <h4 class="font-bold text-lg mb-1">${course.title}</h4>
                            <p class="text-gray-400 text-sm mb-3">${course.description}</p>
                            <div class="flex items-center justify-between text-xs text-gray-500 mb-3">
                                <span><i class="fas fa-user mr-1"></i>${course.instructor}</span>
                                <span><i class="fas fa-clock mr-1"></i>${course.duration} hrs</span>
                            </div>
                            <div class="flex items-center justify-between">
                                <div class="flex gap-2">
                                    <span class="px-2 py-1 rounded ${iconData.bg.split(" ")[0]} ${iconData.text} text-xs">${course.icon.toUpperCase()}</span>
                                    <span class="px-2 py-1 rounded ${levelClass} text-xs">${course.level}</span>
                                </div>
                                <span class="text-xs text-gray-400"><i class="fas fa-book mr-1"></i>${lessonCount} lessons</span>
                            </div>
                        </div>
                    </div>`;
          })
          .join("");
      }

      function openEditCourse(id) {
        const course = courses.find((c) => c.id === id);
        if (!course) return;
        editingCourseId = id;
        document.getElementById("editCourseId").value = id;
        document.getElementById("editCourseTitle").value = course.title;
        document.getElementById("editCourseInstructor").value =
          course.instructor;
        document.getElementById("editCourseLevel").value = course.level;
        document.getElementById("editCourseDuration").value = course.duration;
        document.getElementById("editCourseDesc").value = course.description;
        const preview = document.getElementById("editCourseImagePreview");
        if (course.image) {
          preview.src = course.image;
          preview.classList.add("active");
        } else {
          preview.classList.remove("active");
        }
        openModal("editCourseModal");
      }

      function updateCourse(event) {
        event.preventDefault();
        const course = courses.find((c) => c.id === editingCourseId);
        if (!course) return;
        course.title = document.getElementById("editCourseTitle").value;
        course.instructor = document.getElementById(
          "editCourseInstructor",
        ).value;
        course.level = document.getElementById("editCourseLevel").value;
        course.duration = parseInt(
          document.getElementById("editCourseDuration").value,
        );
        course.description = document.getElementById("editCourseDesc").value;
        const imagePreview = document.getElementById("editCourseImagePreview");
        if (
          imagePreview.classList.contains("active") &&
          imagePreview.src !== course.image
        )
          course.image = imagePreview.src;
        saveCourses();
        renderAdminCourses();
        updateLessonCourseSelect();
        updateAssignModal();
        closeModal("editCourseModal");
        showToast("Course updated!");
        editingCourseId = null;
      }

      function deleteCurrentCourse() {
        if (editingCourseId && confirm("Delete this course?")) {
          deleteCourse(editingCourseId);
          closeModal("editCourseModal");
        }
      }

      function deleteCourse(id) {
        if (confirm("Delete this course?")) {
          const idx = courses.findIndex((c) => c.id === id);
          if (idx > -1) {
            const title = courses[idx].title;
            courses.splice(idx, 1);
            lessons = lessons.filter((l) => l.courseId !== id);
            quizzes = quizzes.filter(
              (q) => !lessons.find((l) => l.id === q.lessonId),
            );
            students.forEach((s) => {
              if (s.assignedCourses)
                s.assignedCourses = s.assignedCourses.filter((ac) =>
                  courses.find((c) => c.title === ac),
                );
            });
            saveCourses();
            saveLessons();
            saveQuizzes();
            saveStudents();
            updateAdminStats();
            renderAdminCourses();
            renderAdminLessons();
            renderAssignmentsTable();
            updateLessonCourseSelect();
            updateAssignModal();
            showToast(`Course "${title}" deleted`);
          }
        }
      }

      // ==================== LESSONS MANAGEMENT ====================
      // ==================== VIDEO & CONTENT BLOCK MANAGEMENT ====================
      let videoCount = 1;
      let contentBlockCount = 1;

      function addVideoField() {
        videoCount++;
        const container = document.getElementById("lessonVideosContainer");
        const div = document.createElement("div");
        div.className =
          "video-field flex flex-col gap-2 p-3 bg-dark/30 rounded-xl";
        div.innerHTML = `
                <input type="url" class="video-url w-full bg-dark/50 border border-gray-700 rounded-xl py-2 px-3 text-sm text-white focus:border-primary focus:outline-none" placeholder="Video URL (YouTube or direct link)">
                <input type="url" class="video-link w-full bg-dark/50 border border-gray-700 rounded-xl py-2 px-3 text-sm text-white focus:border-primary focus:outline-none" placeholder="Related Link (optional)">
                <button type="button" onclick="removeVideoField(this)" class="text-red-400 hover:text-red-300 text-sm self-end"><i class="fas fa-trash mr-1"></i>Remove</button>
            `;
        container.appendChild(div);
      }

      function removeVideoField(btn) {
        const field = btn.closest(".video-field");
        if (field) field.remove();
      }

      function addContentBlock() {
        contentBlockCount++;
        const container = document.getElementById("addContentBlocksContainer");
        const div = document.createElement("div");
        div.className = "content-block glass rounded-xl p-4 space-y-2";
        div.innerHTML = `
                <div class="flex justify-between items-center">
                    <select class="content-type bg-dark/50 border border-gray-700 rounded-lg px-3 py-1 text-sm text-white focus:border-primary focus:outline-none">
                        <option value="text">Text / HTML</option>
                        <option value="code">Code</option>
                        <option value="image">Image URL</option>
                    </select>
                    <button type="button" onclick="removeContentBlock(this)" class="text-red-400 hover:text-red-300"><i class="fas fa-trash"></i></button>
                </div>
                <textarea class="content-value w-full bg-dark/50 border border-gray-700 rounded-xl py-3 px-4 text-white focus:border-primary focus:outline-none" rows="4" placeholder="Enter content here..."></textarea>
                <input type="url" class="content-link w-full bg-dark/50 border border-gray-700 rounded-xl py-2 px-3 text-sm text-white focus:border-primary focus:outline-none" placeholder="Related Link (optional)">
            `;
        container.appendChild(div);
      }

      function removeContentBlock(btn) {
        const block = btn.closest(".content-block");
        if (block) block.remove();
      }

      function addQuizQuestion() {
        quizQuestionCount++;
        const container = document.getElementById("addQuizQuestionsContainer");
        const questionDiv = document.createElement("div");
        questionDiv.className = "glass rounded-xl p-4 space-y-3";
        questionDiv.id = `quizQuestion_${quizQuestionCount}`;
        questionDiv.innerHTML = `
                <div class="flex justify-between items-center">
                    <h5 class="font-medium text-sm">Question ${quizQuestionCount}</h5>
                    <button type="button" onclick="removeQuizQuestion(${quizQuestionCount})" class="text-red-400 hover:text-red-300 text-sm"><i class="fas fa-trash"></i></button>
                </div>
                <input type="text" class="quiz-question-text w-full bg-dark/50 border border-gray-700 rounded-lg py-2 px-3 text-white text-sm focus:border-primary focus:outline-none" placeholder="Enter question..." required>
                <div class="space-y-2">
                    ${[0, 1, 2, 3]
                      .map(
                        (i) => `
                        <div class="flex items-center gap-2">
                            <input type="radio" name="correct_${quizQuestionCount}" value="${i}" class="w-4 h-4 text-primary" ${i === 0 ? "checked" : ""}>
                            <input type="text" class="quiz-option-text w-full bg-dark/50 border border-gray-700 rounded-lg py-2 px-3 text-white text-sm focus:border-primary focus:outline-none" placeholder="Option ${String.fromCharCode(65 + i)}" required>
                        </div>
                    `,
                      )
                      .join("")}
                </div>
                <p class="text-xs text-gray-500">Select the radio button next to the correct answer</p>
            `;
        container.appendChild(questionDiv);
      }

      function removeQuizQuestion(id) {
        const el = document.getElementById(`quizQuestion_${id}`);
        if (el) el.remove();
      }

      function addLesson(event) {
        event.preventDefault();
        const courseId = parseInt(
          document.getElementById("lessonCourseSelect").value,
        );
        const title = document.getElementById("lessonTitle").value;
        const order = parseInt(document.getElementById("lessonOrder").value);

        // Collect all videos with links
        const videos = [];
        document
          .querySelectorAll("#addVideosContainer .video-field")
          .forEach((field) => {
            const url = field.querySelector(".video-url").value.trim();
            const link = field.querySelector(".video-link").value.trim();
            if (url) videos.push({ url, link: link || null });
          });

        // Collect all content blocks with links
        const contentBlocks = [];
        document
          .querySelectorAll("#addContentBlocksContainer .content-block")
          .forEach((block) => {
            const type = block.querySelector(".content-type").value;
            const value = block.querySelector(".content-value").value;
            const link = block.querySelector(".content-link").value.trim();
            if (value.trim())
              contentBlocks.push({ type, content: value, link: link || null });
          });

        const newLesson = {
          id: Date.now(),
          courseId,
          title,
          order,
          videos,
          contentBlocks,
        };
        lessons.push(newLesson);
        saveLessons();

        // Save quiz if questions exist
        const questionDivs = document.querySelectorAll(
          "#addQuizQuestionsContainer > div",
        );
        if (questionDivs.length > 0) {
          const quizQuestions = [];
          questionDivs.forEach((div) => {
            const qText = div.querySelector(".quiz-question-text").value;
            const options = Array.from(
              div.querySelectorAll(".quiz-option-text"),
            ).map((input) => input.value);
            const correct = parseInt(
              div.querySelector('input[type="radio"]:checked').value,
            );
            quizQuestions.push({ question: qText, options, correct });
          });

          quizzes.push({
            id: Date.now(),
            lessonId: newLesson.id,
            questions: quizQuestions,
            passingScore: 70,
          });
          saveQuizzes();
        }

        updateAdminStats();
        renderAdminLessons();
        renderAdminCourses();
        closeModal("addLessonModal");
        showToast(`Lesson "${title}" added!`);
        event.target.reset();
        document.getElementById("addQuizQuestionsContainer").innerHTML = "";
        document.getElementById("addVideosContainer").innerHTML = `
                <div class="video-field flex flex-col gap-2 p-3 bg-dark/30 rounded-xl">
                    <input type="url" class="video-url w-full bg-dark/50 border border-gray-700 rounded-xl py-2 px-3 text-sm text-white focus:border-primary focus:outline-none" placeholder="Video URL (YouTube or direct link)">
                    <input type="url" class="video-link w-full bg-dark/50 border border-gray-700 rounded-xl py-2 px-3 text-sm text-white focus:border-primary focus:outline-none" placeholder="Related Link (optional)">
                    <button type="button" onclick="removeVideoField(this)" class="text-red-400 hover:text-red-300 text-sm self-end"><i class="fas fa-trash mr-1"></i>Remove</button>
                </div>
            `;
        document.getElementById("addContentBlocksContainer").innerHTML = `
                <div class="content-block glass rounded-xl p-4 space-y-2">
                    <div class="flex justify-between items-center">
                        <select class="content-type bg-dark/50 border border-gray-700 rounded-lg px-3 py-1 text-sm text-white focus:border-primary focus:outline-none">
                            <option value="text">Text / HTML</option>
                            <option value="code">Code</option>
                            <option value="image">Image URL</option>
                        </select>
                        <button type="button" onclick="removeContentBlock(this)" class="text-red-400 hover:text-red-300"><i class="fas fa-trash"></i></button>
                    </div>
                    <textarea class="content-value w-full bg-dark/50 border border-gray-700 rounded-xl py-3 px-4 text-white focus:border-primary focus:outline-none" rows="4" placeholder="Enter content here..."></textarea>
                    <input type="url" class="content-link w-full bg-dark/50 border border-gray-700 rounded-xl py-2 px-3 text-sm text-white focus:border-primary focus:outline-none" placeholder="Related Link (optional)">
                </div>
            `;
        videoCount = 1;
        contentBlockCount = 1;
        quizQuestionCount = 0;
      }

      function renderAdminLessons() {
        const container = document.getElementById("adminLessonsList");
        if (lessons.length === 0) {
          container.innerHTML =
            '<div class="text-center py-8 text-gray-400"><i class="fas fa-chalkboard-teacher text-3xl mb-3 opacity-50"></i><p>No lessons created yet</p></div>';
          return;
        }

        container.innerHTML = courses
          .map((course) => {
            const courseLessons = lessons
              .filter((l) => l.courseId === course.id)
              .sort((a, b) => a.order - b.order);
            if (courseLessons.length === 0) return "";

            return `
                    <div class="glass rounded-xl p-4 mb-4">
                        <div class="flex items-center justify-between mb-3">
                            <h4 class="font-bold text-lg">${course.title}</h4>
                            <span class="text-xs text-gray-400">${courseLessons.length} lessons</span>
                        </div>
                        <div class="space-y-2">
                            ${courseLessons
                              .map((lesson) => {
                                const quiz = quizzes.find(
                                  (q) => q.lessonId === lesson.id,
                                );
                                return `
                                    <div class="flex items-center justify-between p-3 rounded-lg bg-dark/30">
                                        <div class="flex items-center gap-3">
                                            <span class="text-xs text-gray-500 w-6">${lesson.order}.</span>
                                            <div>
                                                <p class="font-medium text-sm">${lesson.title}</p>
                                                ${quiz ? `<span class="text-xs text-pink-400"><i class="fas fa-question-circle mr-1"></i>${quiz.questions.length} questions</span>` : '<span class="text-xs text-gray-500">No quiz</span>'}
                                            </div>
                                        </div>
                                        <button onclick="deleteLesson(${lesson.id})" class="text-gray-500 hover:text-red-400 transition-colors"><i class="fas fa-trash"></i></button>
                                    </div>`;
                              })
                              .join("")}
                        </div>
                    </div>`;
          })
          .join("");
      }

      function deleteLesson(lessonId) {
        if (confirm("Delete this lesson and its quiz?")) {
          const idx = lessons.findIndex((l) => l.id === lessonId);
          if (idx > -1) {
            lessons.splice(idx, 1);
            quizzes = quizzes.filter((q) => q.lessonId !== lessonId);
            saveLessons();
            saveQuizzes();
            updateAdminStats();
            renderAdminLessons();
            renderAdminCourses();
            showToast("Lesson deleted");
          }
        }
      }

      // ==================== ASSIGNMENTS ====================
      function renderAssignmentsTable() {
        const tbody = document.getElementById("assignmentsTable");
        let allAssignments = [];
        students.forEach((s) => {
          (s.assignedCourses || []).forEach((c) => {
            const course = courses.find((course) => course.title === c);
            if (course)
              allAssignments.push({
                student: s.name,
                course: course.title,
                date: new Date().toLocaleDateString(),
                status: "Active",
              });
          });
        });
        if (allAssignments.length === 0) {
          tbody.innerHTML =
            '<tr><td colspan="5" class="text-center py-8 text-gray-400">No assignments yet</td></tr>';
          return;
        }
        tbody.innerHTML = allAssignments
          .map(
            (a) => `
                <tr class="border-b border-gray-800 hover:bg-white/5 transition-colors">
                    <td class="py-4 pl-4">${a.student}</td>
                    <td class="py-4">${a.course}</td>
                    <td class="py-4">${a.date}</td>
                    <td class="py-4"><span class="px-3 py-1 rounded-full text-xs bg-green-500/20 text-green-400">${a.status}</span></td>
                    <td class="py-4 pr-4"><button class="text-gray-400 hover:text-red-400 transition-colors"><i class="fas fa-unlink"></i></button></td>
                </tr>`,
          )
          .join("");
      }

      function assignCourses(event) {
        event.preventDefault();
        const selectedStudents = Array.from(
          document.querySelectorAll(
            '#assignStudentsList input[name="student"]:checked',
          ),
        ).map((cb) => parseInt(cb.value));
        const selectedCourses = Array.from(
          document.querySelectorAll(
            '#assignCoursesList input[name="course"]:checked',
          ),
        ).map((cb) => parseInt(cb.value));
        if (selectedStudents.length === 0) {
          showToast("Please select at least one student", "error");
          return;
        }
        if (selectedCourses.length === 0) {
          showToast("Please select at least one course", "error");
          return;
        }

        let assignmentCount = 0;
        selectedStudents.forEach((studentIndex) => {
          const student = students[studentIndex];
          if (!student.assignedCourses) student.assignedCourses = [];
          selectedCourses.forEach((courseId) => {
            const course = courses.find((c) => c.id === courseId);
            if (course && !student.assignedCourses.includes(course.title)) {
              student.assignedCourses.push(course.title);
              assignmentCount++;
              studentNotifications.push({
                id: Date.now() + Math.random(),
                studentId: student.id,
                title: "New Course Assigned",
                message: `You have been assigned to "${course.title}"`,
                read: false,
                date: new Date().toISOString(),
                type: "assignment",
              });
            }
          });
        });

        saveStudents();
        saveNotifications();
        updateAdminStats();
        renderStudentsTable();
        renderAssignmentsTable();
        renderStudentCourses();
        closeModal("assignCourseModal");
        showToast(
          `Assigned ${assignmentCount} course(s) to ${selectedStudents.length} student(s)!`,
        );
        document
          .querySelectorAll('#assignCourseModal input[type="checkbox"]')
          .forEach((cb) => (cb.checked = false));
      }

      function updateAssignModal() {
        const studentsContainer = document.getElementById("assignStudentsList");
        const coursesContainer = document.getElementById("assignCoursesList");
        if (students.length === 0)
          studentsContainer.innerHTML =
            '<p class="text-gray-500 text-sm text-center py-4">No students available. Create students first.</p>';
        else
          studentsContainer.innerHTML = students
            .map(
              (student, index) => `
                <label class="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-white/5 transition-colors">
                    <input type="checkbox" name="student" value="${index}" class="w-4 h-4 rounded border-gray-600 text-primary focus:ring-primary bg-dark/50">
                    <div class="flex items-center gap-3"><img src="https://ui-avatars.com/api/?name=${encodeURIComponent(student.name)}&background=6366f1&color=fff" class="w-8 h-8 rounded-full"><div><p class="font-medium text-sm">${student.name}</p><p class="text-xs text-gray-500">${student.email}</p></div></div>
                </label>`,
            )
            .join("");

        coursesContainer.innerHTML = courses
          .map(
            (course) => `
                <label class="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-white/5 transition-colors">
                    <input type="checkbox" name="course" value="${course.id}" class="w-4 h-4 rounded border-gray-600 text-primary focus:ring-primary bg-dark/50">
                    <div class="flex items-center gap-3"><div class="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center"><i class="fas fa-book text-primary text-sm"></i></div><div><p class="font-medium text-sm">${course.title}</p><p class="text-xs text-gray-500">${course.duration} hours • ${course.level}</p></div></div>
                </label>`,
          )
          .join("");
      }

      // ==================== MODALS & UTILS ====================
      function openModal(modalId) {
        if (modalId === "assignCourseModal") updateAssignModal();
        if (modalId === "addLessonModal") updateLessonCourseSelect();
        document.getElementById(modalId).classList.remove("hidden");
      }

      function updateLessonCourseSelect() {
        const select = document.getElementById("lessonCourseSelect");
        select.innerHTML =
          '<option value="">Choose a course...</option>' +
          courses
            .map((c) => `<option value="${c.id}">${c.title}</option>`)
            .join("");
      }

      function closeModal(modalId) {
        document.getElementById(modalId).classList.add("hidden");
      }

      function logout() {
        currentUser = null;
        Storage.save(Storage.KEYS.CURRENT_USER, null);
        document.getElementById("mainApp").classList.add("hidden");
        document.getElementById("loginPage").classList.remove("hidden");
        document.getElementById("loginEmail").value = "";
        document.getElementById("loginPassword").value = "";
        document.getElementById("studentView").classList.add("hidden");
        document.getElementById("adminView").classList.add("hidden");
        document.getElementById("courseLearningView").classList.add("hidden");
        showToast("Logged out successfully");
      }

      function showToast(message, type = "success") {
        const toast = document.getElementById("toast");
        const toastMessage = document.getElementById("toastMessage");
        const iconDiv = document.getElementById("toastIcon");
        toastMessage.textContent = message;
        if (type === "error") {
          iconDiv.className =
            "w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center";
          iconDiv.innerHTML = '<i class="fas fa-exclamation text-red-400"></i>';
        } else {
          iconDiv.className =
            "w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center";
          iconDiv.innerHTML = '<i class="fas fa-check text-green-400"></i>';
        }
        toast.classList.remove("translate-y-20", "opacity-0");
        setTimeout(() => {
          toast.classList.add("translate-y-20", "opacity-0");
        }, 3000);
      }

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          document.querySelectorAll('[id$="Modal"]').forEach((modal) => {
            if (!modal.classList.contains("hidden"))
              modal.classList.add("hidden");
          });
          document.getElementById("notificationsPanel").classList.add("hidden");
          document
            .getElementById("adminNotificationsPanel")
            .classList.add("hidden");
        }
      });

      document.addEventListener("click", (e) => {
        if (
          !e.target.closest("#notificationsPanel") &&
          !e.target.closest('button[onclick="toggleNotifications()"]')
        )
          document.getElementById("notificationsPanel").classList.add("hidden");
        if (
          !e.target.closest("#adminNotificationsPanel") &&
          !e.target.closest('button[onclick="toggleAdminNotifications()"]')
        )
          document
            .getElementById("adminNotificationsPanel")
            .classList.add("hidden");
      });

      document.getElementById("currentDate").textContent =
        new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });

      // ==================== INITIALIZATION ====================
      loadAllData();
   
