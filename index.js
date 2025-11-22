#!/usr/bin/env node

async function fetchGithubActivity(username) {
  const response = await fetch(
    `https://api.github.com/users/${username}/events`,
    {
      headers: {
        "User-Agent": "node.js",
        Accept: "application/vnd.github+json",
      },
    }
  );

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("User not found. Please check the username.");
    } else {
      throw new Error(`Error fetching data: ${response.status}`);
    }
  }
  return response.json();
}

function displayActivity(events) {
  if (events.length === 0) {
    console.log("No recent activity found.");
    return;
  }

  events.forEach((event) => {
    let action;

    switch (event.type) {
      case "PushEvent":
        const commits = event.payload.commits?.length || 1;
        const branch = event.payload.ref.replace("refs/heads/", "");
        action = `Pushed ${commits} commit(s) to ${branch} on ${event.repo.name}`;
        break;
      case "IssuesEvent":
        action = `${event.payload.action} an issue in ${event.repo.name}`;
        break;

      case "WatchEvent":
        action = `Starred ${event.repo.name}`;
        break;

      case "ForkEvent":
        action = `Forked ${event.repo.name}`;
        break;

      case "CreateEvent":
        action = `Created ${event.payload.ref_type} in ${event.repo.name}`;
        break;

      default:
        action = `${event.type.replace("Event", "")} in ${event.repo.name}`;
    }

    console.log(`- ${action}`);
  });
}

// Main CLI
const username = process.argv[2];
if (!username) {
  console.error(`Please provide your Github username`);
  process.exit(1);
}

fetchGithubActivity(username)
  .then((events) => {
    displayActivity(events);
  })
  .catch((error) => {
    console.error(`Error happen`, error.message);
    process.exit(1);
  });
