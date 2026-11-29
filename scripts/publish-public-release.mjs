import { execFileSync, spawnSync } from "node:child_process";
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const publicRepo =
  process.env.PUBLIC_RELEASE_REPO ||
  "git@github.com:magicconch0106/NeoRead-Gin-Releases.git";

const { version } = JSON.parse(
  await readFile(join(root, "apps/desktop/package.json"), "utf8"),
);
const tag = `v${version}`;
const releaseNotesAll = JSON.parse(
  await readFile(join(root, "docs/release-notes.json"), "utf8"),
);
const items = releaseNotesAll[version] || [];

function run(cmd, args, cwd = root) {
  const res = spawnSync(cmd, args, { cwd, stdio: "inherit" });
  if (res.error) throw res.error;
  if (res.status !== 0) {
    throw new Error(`${cmd} ${args.join(" ")} exited with ${res.status}`);
  }
}

const work = await mkdtemp(join(tmpdir(), "neoread-public-release-"));
try {
  run("git", ["clone", "--depth", "1", publicRepo, work]);
  run("git", ["checkout", "-B", `staging/${tag}`], work);
  const payload = join(work, "payload");
  await rm(payload, { recursive: true, force: true });
  await mkdir(payload, { recursive: true });

  await cp(
    join(root, "release/SHA256SUMS.txt"),
    join(payload, "SHA256SUMS.txt"),
  );

  const noteLines = [
    `## NeoRead ${version}（Gin 个人版）`,
    "",
    ...items.map((item) =>
      item.body ? `- **${item.title}**：${item.body}` : `- **${item.title}**`,
    ),
    "",
  ];
  await writeFile(join(payload, "release-notes.md"), noteLines.join("\n"));

  const files = (await readdir(join(root, "release"))).filter((f) =>
    f.startsWith(`NeoRead-${version}-`),
  );
  for (const file of files) {
    run("split", [
      "-b",
      "80m",
      "-d",
      "-a",
      "3",
      join(root, "release", file),
      join(payload, `${file}.part`),
    ]);
  }

  run("git", ["add", "payload"], work);
  run("git", ["commit", "-m", `Stage ${tag} installers`], work);
  run("git", ["push", "--force", "origin", `staging/${tag}`], work);
  console.log(`Staged ${tag} to ${publicRepo} — GitHub Actions will publish the Release automatically.`);
} finally {
  await rm(work, { recursive: true, force: true });
}
