module.exports = {
  apps: [{
    name: "ecoraee-api",
    cwd: require("node:path").resolve(__dirname, ".."),
    script: "./infrastructure/run-api.sh",
    interpreter: "/bin/bash",
    instances: 1,
    autorestart: true,
    restart_delay: 1500,
  }],
};
