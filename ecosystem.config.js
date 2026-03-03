module.exports = {
  apps: [
    {
      name: "awl_node",
      script: "app.js", // Change this to your entry point if different
      env: {
        NODE_ENV: "development",
        PORT: 8001
      },
      env_production: {
        NODE_ENV: "production",
        PORT: 8001
      }
    }
  ]
}
