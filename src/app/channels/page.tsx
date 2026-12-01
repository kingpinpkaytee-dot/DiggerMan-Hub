import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Radio, Plus } from "lucide-react";
import { PROVIDER_LABELS, type OAuthProvider, isProviderConfigured } from "@/lib/oauth/providers";
import { isBufferConfigured } from "@/lib/buffer/client";

const providers: OAuthProvider[] = ["meta", "x", "linkedin", "tiktok"];

export default function ChannelsPage() {
  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Channels</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            Connected social profiles and publishing integrations
          </p>
        </div>
        <Button size="sm" disabled>
          <Plus className="h-4 w-4" />
          Connect channel
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Radio className="h-4 w-4" />
            Buffer GraphQL
          </CardTitle>
          <CardDescription>Server-side channel discovery and draft creation</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {isBufferConfigured() ? (
            <p className="text-sm text-emerald-500">Buffer API key and organization ID are configured on the server.</p>
          ) : (
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              Configure <code className="rounded bg-[hsl(var(--muted))] px-1">BUFFER_API_KEY</code> and{" "}
              <code className="rounded bg-[hsl(var(--muted))] px-1">BUFFER_ORG_ID</code> in the server environment.
            </p>
          )}
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            The Compose screen can discover connected Buffer channels and save drafts. It does not publish or schedule posts.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        {providers.map((p) => (
          <Card key={p}>
            <CardHeader>
              <CardTitle className="text-base">{PROVIDER_LABELS[p]}</CardTitle>
              <CardDescription>Native OAuth connection (developer app required)</CardDescription>
            </CardHeader>
            <CardContent>
              {isProviderConfigured(p) ? (
                <p className="text-sm text-emerald-500">Keys present — authorization flow still requires implementation and testing.</p>
              ) : (
                <p className="text-sm text-[hsl(var(--muted-foreground))]">Developer credentials not configured.</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
