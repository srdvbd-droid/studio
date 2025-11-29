
'use client';

import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Info } from 'lucide-react';

export default function SettingsPage() {

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Settings" />
      <div className="grid grid-cols-1 gap-6">
        <Card>
           <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              About App
            </CardTitle>
            <CardDescription>
              Information about this application.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">App Name</span>
                <span className="text-sm font-medium">Maa Telecom</span>
             </div>
             <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Version</span>
                <span className="text-sm font-medium">1.0.0</span>
             </div>
             <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Developer</span>
                <span className="text-sm font-medium">Abu Bakkar Siddique</span>
             </div>
             <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Contact</span>
                <span className="text-sm font-medium">01774777100</span>
             </div>
             <p className="text-xs text-muted-foreground pt-4">
              This application is designed to manage invoices, repairs, and customers for your telecom business efficiently.
             </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
