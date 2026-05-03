/* =============================================================================
 * API REFERENCE PAGE
 * -----------------------------------------------------------------------------
 * Developer-facing documentation for the OSINT analyze endpoint. Pure content
 * page — does not call any backend. Mirrors backend-guide/CONTRACT.md so
 * integrators get the same source of truth from the UI.
 * =========================================================================== */

import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Lock, Server, AlertTriangle } from "lucide-react";
import Footer from "@/components/landing/footer/Footer";

// Small inline code block — safe because content is hard-coded, never user input.
const CodeBlock = ({ children }: { children: string }) => (
  <pre className="rounded-lg bg-muted/60 border border-border p-4 text-xs sm:text-sm overflow-x-auto font-mono">
    {children}
  </pre>
);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Card className="mb-6">
    <CardHeader>
      <CardTitle className="text-xl">{title}</CardTitle>
    </CardHeader>
    <CardContent className="space-y-3 text-sm text-muted-foreground leading-relaxed">
      {children}
    </CardContent>
  </Card>
);

const ApiReferencePage = () => (
  <>
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <header className="mb-10">
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="secondary">v1</Badge>
          <Badge variant="outline" className="gap-1"><ShieldCheck className="h-3 w-3" /> Bearer required</Badge>
        </div>
        <h1 className="text-4xl font-bold text-foreground mb-3">API Reference</h1>
        <p className="text-muted-foreground text-lg">
          A single endpoint powers every OSINT scan in TraanaAI. Use it from your own
          backend, scripts, or incident-response automations.
        </p>
      </header>

      <Section title="Endpoint Overview">
        <div className="flex items-center gap-2">
          <Badge>POST</Badge>
          <code className="font-mono text-foreground">/api/osint/analyze</code>
        </div>
        <p>Accepts a single subject (username, email, image, URL, or phone) and returns a normalized <code>OsintReport</code>.</p>
      </Section>

      <Section title="Request Format">
        <p>Send a JSON body. Either <code>input</code> or <code>imageBase64</code> must be present.</p>
        <CodeBlock>{`{
  "type": "username | email | image | url | phone",
  "input": "string",            // for text-based scans
  "imageBase64": "string"       // required when type = "image"
}`}</CodeBlock>
        <p>Headers:</p>
        <CodeBlock>{`Authorization: Bearer <YOUR_TOKEN>
Content-Type: application/json`}</CodeBlock>
      </Section>

      <Section title="Response Format — OsintReport">
        <CodeBlock>{`{
  "subject": "string",
  "type": "username | email | image | url | phone",
  "riskScore": 0-100,
  "riskLevel": "low | medium | high",
  "summary": "string",
  "findings": [
    {
      "engine": "string",
      "label": "string",
      "severity": "info | low | medium | high",
      "data": { /* engine-specific */ },
      "source": "string",
      "timestamp": "ISO-8601"
    }
  ],
  "evidenceHash": "sha256:...",
  "generatedAt": "ISO-8601"
}`}</CodeBlock>
      </Section>

      <Section title="Example — Email Scan">
        <CodeBlock>{`POST /api/osint/analyze
{
  "type": "email",
  "input": "alex@example.com"
}`}</CodeBlock>
      </Section>

      <Section title="Example — Username Scan">
        <CodeBlock>{`POST /api/osint/analyze
{
  "type": "username",
  "input": "alex_dev"
}`}</CodeBlock>
      </Section>

      <Section title="Error Handling">
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>400 Bad Request</strong> — invalid <code>type</code>, missing input, or malformed base64.</li>
          <li><strong>401 Unauthorized</strong> — missing or expired bearer token.</li>
          <li><strong>429 Too Many Requests</strong> — rate limit hit; retry with backoff.</li>
          <li><strong>500 Internal Server Error</strong> — engine failure; safe to retry once.</li>
          <li><strong>Timeout</strong> — clients should set a 30s timeout per request.</li>
        </ul>
      </Section>

      <Section title="Notes & Constraints">
        <ul className="list-disc pl-5 space-y-1">
          <li><Lock className="inline h-3 w-3 mr-1" /> All requests must use <strong>HTTPS</strong> and a valid Bearer token.</li>
          <li><Server className="inline h-3 w-3 mr-1" /> Image payloads must be <strong>base64-encoded</strong>, max 5 MB.</li>
          <li><AlertTriangle className="inline h-3 w-3 mr-1" /> Never send personal data you don't have consent to process.</li>
          <li>For full reference implementations see <code>/backend-guide</code> in the repository (Node.js + Python).</li>
        </ul>
      </Section>

      <div className="mt-10 text-center text-sm text-muted-foreground">
        Looking for the spec file? See <Link to="/" className="text-primary underline-offset-4 hover:underline">home</Link>{" "}
        or the <code>backend-guide/CONTRACT.md</code> file in the project.
      </div>
    </div>
    <Footer />
  </>
);

export default ApiReferencePage;
