document.getElementById("signupForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value;
  const rollno = document.getElementById("rollno").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  // Validate email domain
  if (!email.toLowerCase().endsWith("@kongu.edu")) {
    alert("❌ Only kongu.edu email addresses are allowed");
    return;
  }

  try {
    const res = await fetch("http://localhost:5000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, rollno, password, email })
    });

    const data = await res.json();
  
    if (res.ok) {
      // ✅ Save user ID to localStorage
      if (data.userId) {
        localStorage.setItem("userId", data.userId);
      }

      alert("✅ Signup Successful! Redirecting...");
      console.log(data);
      window.location.href = "menu.html"; // Redirect to menu
    } else {
      alert("❌ " + (data.error || "Signup failed"));
    }
  } catch (err) {
    console.error("Error:", err);
    alert("Something went wrong");
  }
});
