// Templates adapted from github/gitignore (CC0-1.0), trimmed to the commonly needed rules.
export type Template = { id: string; name: string; group: 'Languages' | 'Frameworks & Tools' | 'Editors' | 'OS' | 'Misc'; rules: string };

export const TEMPLATES: Template[] = [
  { id: 'node', name: 'Node', group: 'Languages', rules: `node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
.pnpm-store/
.npm
.yarn/cache
.yarn/install-state.gz
dist/
build/
coverage/
.nyc_output/
.next/
.nuxt/
.astro/
.vite/
.cache/
.parcel-cache/
.turbo/
*.tsbuildinfo
.eslintcache` },
  { id: 'python', name: 'Python', group: 'Languages', rules: `__pycache__/
*.py[cod]
*$py.class
*.so
.Python
build/
dist/
*.egg-info/
.eggs/
.venv/
venv/
env/
.pytest_cache/
.mypy_cache/
.ruff_cache/
.coverage
htmlcov/
.tox/
.ipynb_checkpoints/
*.ipynb_checkpoints` },
  { id: 'jupyter', name: 'Jupyter', group: 'Frameworks & Tools', rules: `.ipynb_checkpoints/
*/.ipynb_checkpoints/*
profile_default/
ipython_config.py` },
  { id: 'r', name: 'R', group: 'Languages', rules: `.Rhistory
.Rapp.history
.RData
.Ruserdata
.Rproj.user/
*.Rproj
rsconnect/
*_cache/
/cache/
*.utf8.md
*.knit.md` },
  { id: 'sas', name: 'SAS', group: 'Languages', rules: `*.sas7bdat.lck
*.lck
*.log
*.lst
*.sas7bcat` },
  { id: 'go', name: 'Go', group: 'Languages', rules: `*.exe
*.exe~
*.dll
*.so
*.dylib
*.test
*.out
go.work
go.work.sum
vendor/` },
  { id: 'java', name: 'Java', group: 'Languages', rules: `*.class
*.jar
*.war
*.ear
*.log
hs_err_pid*
replay_pid*
target/
.gradle/
build/
out/
!gradle/wrapper/gradle-wrapper.jar` },
  { id: 'rust', name: 'Rust', group: 'Languages', rules: `/target/
**/*.rs.bk
*.pdb` },
  { id: 'dotnet', name: '.NET / C#', group: 'Languages', rules: `[Bb]in/
[Oo]bj/
[Dd]ebug/
[Rr]elease/
*.user
*.suo
*.userprefs
.vs/
*.nupkg
TestResults/
project.lock.json` },
  { id: 'php', name: 'PHP', group: 'Languages', rules: `/vendor/
composer.phar
.phpunit.result.cache
.php-cs-fixer.cache` },
  { id: 'ruby', name: 'Ruby', group: 'Languages', rules: `*.gem
.bundle/
vendor/bundle/
/log/*
/tmp/*
coverage/
.byebug_history` },
  { id: 'dart', name: 'Flutter / Dart', group: 'Languages', rules: `.dart_tool/
.packages
.pub-cache/
.pub/
build/
.flutter-plugins
.flutter-plugins-dependencies` },
  { id: 'android', name: 'Android', group: 'Frameworks & Tools', rules: `*.apk
*.aab
*.ap_
.gradle/
local.properties
captures/
.externalNativeBuild/
.cxx/
*.keystore
!debug.keystore` },
  { id: 'swift', name: 'iOS / Swift', group: 'Languages', rules: `xcuserdata/
*.xcscmblueprint
*.xccheckout
DerivedData/
build/
*.ipa
*.dSYM.zip
*.dSYM
Pods/
.swiftpm/
.build/
Carthage/Build/` },
  { id: 'docker', name: 'Docker', group: 'Frameworks & Tools', rules: `.docker/
docker-compose.override.yml
*.tar` },
  { id: 'terraform', name: 'Terraform', group: 'Frameworks & Tools', rules: `**/.terraform/*
*.tfstate
*.tfstate.*
crash.log
crash.*.log
*.tfvars
*.tfvars.json
override.tf
override.tf.json
*_override.tf
*_override.tf.json
.terraformrc
terraform.rc
.terraform.lock.hcl` },
  { id: 'k8s', name: 'Kubernetes / Helm', group: 'Frameworks & Tools', rules: `charts/*.tgz
kubeconfig
*.kubeconfig
.kube/` },
  { id: 'dbt', name: 'dbt', group: 'Frameworks & Tools', rules: `target/
dbt_packages/
dbt_modules/
logs/
profiles.yml` },
  { id: 'vscode', name: 'VS Code', group: 'Editors', rules: `.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
*.code-workspace
.history/` },
  { id: 'jetbrains', name: 'JetBrains', group: 'Editors', rules: `.idea/
*.iml
*.ipr
*.iws
out/` },
  { id: 'vim', name: 'Vim', group: 'Editors', rules: `[._]*.s[a-v][a-z]
[._]*.sw[a-p]
[._]s[a-rt-v][a-z]
[._]ss[a-gi-z]
[._]sw[a-p]
Session.vim
.netrwhist
*~
tags` },
  { id: 'macos', name: 'macOS', group: 'OS', rules: `.DS_Store
.AppleDouble
.LSOverride
._*
.Spotlight-V100
.Trashes
.fseventsd` },
  { id: 'windows', name: 'Windows', group: 'OS', rules: `Thumbs.db
Thumbs.db:encryptable
ehthumbs.db
Desktop.ini
$RECYCLE.BIN/
*.lnk` },
  { id: 'linux', name: 'Linux', group: 'OS', rules: `*~
.fuse_hidden*
.directory
.Trash-*
.nfs*` },
  { id: 'env', name: 'Env & secrets', group: 'Misc', rules: `.env
.env.*
!.env.example
*.pem
*.key
*.p12
secrets.*
credentials.json` },
  { id: 'logs', name: 'Logs & temp', group: 'Misc', rules: `logs/
*.log
tmp/
temp/
*.tmp
*.bak
*.swp` },
  { id: 'data', name: 'Data files', group: 'Misc', rules: `data/raw/
data/processed/
*.csv
*.parquet
*.sqlite
*.db
*.xlsx
!data/sample/**` },
];

export function buildGitignore(ids: string[], header = true): string {
  const seen = new Set<string>();
  const sections: string[] = [];
  for (const id of ids) {
    const t = TEMPLATES.find((x) => x.id === id);
    if (!t) continue;
    const lines = t.rules.split('\n').map((l) => l.trim()).filter((l) => l && !seen.has(l));
    lines.forEach((l) => seen.add(l));
    if (lines.length) sections.push(`# ${'='.repeat(3)} ${t.name} ${'='.repeat(3)}\n${lines.join('\n')}`);
  }
  if (!sections.length) return '';
  const top = header ? `# .gitignore generated for: ${ids.map((i) => TEMPLATES.find((t) => t.id === i)?.name).filter(Boolean).join(', ')}\n\n` : '';
  return top + sections.join('\n\n') + '\n';
}
