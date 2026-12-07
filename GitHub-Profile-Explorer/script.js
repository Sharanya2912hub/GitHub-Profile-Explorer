
const searchBtn = document.getElementById("searchBtn");
const usernameInput = document.getElementById("username");

searchBtn.addEventListener("click", searchUser);

usernameInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchUser();
    }
});

async function searchUser() {
    const username = usernameInput.value.trim();

    const message = document.getElementById("message");
    const profile = document.getElementById("profile");

    if (!username) {
        message.textContent = "Please enter a GitHub username!";
        profile.classList.add("hidden");
        return;
    }

    message.textContent = "Loading profile...";
    profile.classList.add("hidden");
    searchBtn.disabled = true;

    try {
        const response = await fetch(
            `https://api.github.com/users/${encodeURIComponent(username)}`
        );

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("GitHub user not found!");
            }

            if (response.status === 403) {
                throw new Error("API rate limit reached. Try again later.");
            }

            throw new Error("Unable to fetch GitHub profile.");
        }

        const user = await response.json();

        displayProfile(user);

        await getRepositories(username);

        message.textContent = "";

        profile.classList.remove("hidden");

    } catch (error) {
        message.textContent = error.message;
        profile.classList.add("hidden");
    } finally {
        searchBtn.disabled = false;
    }
}

function displayProfile(user) {
    document.getElementById("avatar").src = user.avatar_url;

    document.getElementById("name").textContent =
        user.name || user.login;

    document.getElementById("login").textContent =
        "@" + user.login;

    document.getElementById("bio").textContent =
        user.bio || "No bio available.";

    document.getElementById("followers").textContent =
        user.followers;

    document.getElementById("following").textContent =
        user.following;

    document.getElementById("repos").textContent =
        user.public_repos;

    const profileLink = document.getElementById("profileLink");

    profileLink.href = user.html_url;
}

async function getRepositories(username) {
    const repoList = document.getElementById("repoList");

    repoList.replaceChildren();

    const response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=6`
    );

    if (!response.ok) {
        throw new Error("Unable to fetch repositories.");
    }

    const repositories = await response.json();

    if (repositories.length === 0) {
        repoList.textContent = "No public repositories found.";
        return;
    }

    repositories.forEach(repo => {
        const card = document.createElement("div");
        card.className = "repo-card";

        const title = document.createElement("h3");
        const link = document.createElement("a");

        link.href = repo.html_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = repo.name;

        title.appendChild(link);

        const description = document.createElement("p");
        description.textContent =
            repo.description || "No description available.";

        const info = document.createElement("div");
        info.className = "repo-info";

        info.textContent =
            `⭐ ${repo.stargazers_count} | 🍴 ${repo.forks_count} | ${repo.language || "No language"}`;

        card.append(title, description, info);

        repoList.appendChild(card);
    });
}
