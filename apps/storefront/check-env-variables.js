const c = require("ansi-colors");

const requiredEnvs = [
  {
    key: "NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY",
    // TODO: we need a good doc to point this to
    description:
      "Learn how to create a publishable key: https://docs.medusajs.com/v2/resources/storefront-development/publishable-api-keys",
  },
];

// The production image (deploy/storefront.Dockerfile) also needs the public
// addresses and the Stripe key: they are written into the pages at build
// time. Not required by a local `next build`.
if (process.env.REQUIRE_PRODUCTION_ENV === "true") {
  requiredEnvs.push(
    {
      key: "NEXT_PUBLIC_MEDUSA_BACKEND_URL",
      description: "Public address of the Medusa backend (https://…).",
    },
    {
      key: "NEXT_PUBLIC_BASE_URL",
      description: "Public address of the shop (https://…).",
    },
    {
      key: "NEXT_PUBLIC_STRIPE_KEY",
      description: "Stripe publishable key (pk_live_… for real payments).",
    }
  )
}

function checkEnvVariables() {
  const missingEnvs = requiredEnvs.filter(function (env) {
    c;
    return !process.env[env.key];
  });

  if (missingEnvs.length > 0) {
    console.error(
      c.red.bold("\n🚫 Error: Missing required environment variables\n")
    );

    missingEnvs.forEach(function (env) {
      console.error(c.yellow(`  ${c.bold(env.key)}`));
      if (env.description) {
        console.error(c.dim(`    ${env.description}\n`));
      }
    });

    console.error(
      c.yellow(
        "\nPlease set these variables in your .env file or environment before starting the application.\n"
      )
    );

    process.exit(1);
  }
}

module.exports = checkEnvVariables;
