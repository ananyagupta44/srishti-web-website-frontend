import { APP_LINK_HOSTS, IOS_BUNDLE_ID } from "@/lib/appLinking";

/** Apple Universal Links association file. */
export async function GET() {
  const body = {
    applinks: {
      apps: [],
      details: [
        {
          appID: `${process.env.APPLE_TEAM_ID ?? "TEAMID"}.${IOS_BUNDLE_ID}`,
          paths: ["/app/*"],
        },
      ],
    },
  };

  if (!process.env.APPLE_TEAM_ID) {
    console.warn(
      "[aasa] APPLE_TEAM_ID is not set; iOS Universal Links will not verify until it is configured.",
    );
  }

  void APP_LINK_HOSTS;

  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=3600",
    },
  });
}