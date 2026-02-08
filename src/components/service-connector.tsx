"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ServiceConnectorProps {
  name: string;
  icon: React.ReactNode;
  connected: boolean;
  userName?: string;
  onConnect: () => void;
  onDisconnect: () => void;
  color: string;
}

export function ServiceConnector({
  name,
  icon,
  connected,
  userName,
  onConnect,
  onDisconnect,
  color,
}: ServiceConnectorProps) {
  return (
    <Card className="relative overflow-hidden">
      <div className={`absolute top-0 left-0 right-0 h-1 ${color}`} />
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-3xl">{icon}</div>
            <div>
              <h3 className="font-semibold text-lg">{name}</h3>
              {connected && userName && (
                <p className="text-sm text-muted-foreground">{userName}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {connected ? (
              <>
                <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                  Connected
                </Badge>
                <Button variant="ghost" size="sm" onClick={onDisconnect}>
                  Disconnect
                </Button>
              </>
            ) : (
              <Button onClick={onConnect} className={color}>
                Connect
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
