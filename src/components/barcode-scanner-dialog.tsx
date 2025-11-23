
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, NotFoundException, IScannerControls } from '@zxing/library';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

type BarcodeScannerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onScan: (barcode: string) => void;
};

export function BarcodeScannerDialog({ open, onOpenChange, onScan }: BarcodeScannerDialogProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const { toast } = useToast();
  const codeReader = new BrowserMultiFormatReader();

  useEffect(() => {
    if (open) {
      const initializeScanner = async () => {
        try {
          const devices = await codeReader.listVideoInputDevices();
          setVideoDevices(devices);
          if (devices.length > 0) {
            const firstDeviceId = devices[0].deviceId;
            setSelectedDeviceId(firstDeviceId);
          } else {
             toast({ variant: 'destructive', title: 'ক্যামেরা পাওয়া যায়নি', description: 'কোনো ব্যবহারযোগ্য ক্যামেরা ডিভাইস খুঁজে পাওয়া যায়নি।' });
          }
        } catch (err) {
          console.error("Camera access error:", err);
          toast({ variant: 'destructive', title: 'ক্যামেরা অ্যাক্সেস ত্রুটি', description: 'ক্যামেরা অ্যাক্সেস করা যায়নি। অনুগ্রহ করে অনুমতি পরীক্ষা করুন।' });
          onOpenChange(false);
        }
      };
      initializeScanner();
    } else {
      // Cleanup when dialog is closed
      if (controlsRef.current) {
        controlsRef.current.stop();
        controlsRef.current = null;
      }
      codeReader.reset();
    }

    return () => {
        if (controlsRef.current) {
          controlsRef.current.stop();
          controlsRef.current = null;
        }
        codeReader.reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (open && selectedDeviceId && videoRef.current) {
      startScan(selectedDeviceId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, selectedDeviceId]);

  const startScan = async (deviceId: string) => {
    if (!videoRef.current) return;
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { deviceId: { exact: deviceId } } });
        videoRef.current.srcObject = stream;
        controlsRef.current = await codeReader.decodeFromStream(stream, videoRef.current, (result, error, controls) => {
            if (result) {
                controls.stop();
                onScan(result.getText());
            }
            if (error && !(error instanceof NotFoundException)) {
                console.error('বারকোড ডিকোড ত্রুটি:', error);
                toast({ variant: "destructive", title: "স্ক্যান ত্রুটি", description: "বারকোড ডিকোড করা যায়নি।" });
                controls.stop();
                onOpenChange(false);
            }
        });

    } catch (err) {
        console.error("ক্যামেরা শুরু করতে সমস্যা:", err);
        toast({ variant: "destructive", title: "ক্যামেরা ত্রুটি", description: "ক্যামেরা চালু করা যায়নি।" });
        onOpenChange(false);
    }
  };


  const handleStop = () => {
    if (controlsRef.current) {
      controlsRef.current.stop();
      controlsRef.current = null;
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>বারকোড স্ক্যান করুন</DialogTitle>
          <DialogDescription>
          আপনার ফোনের ক্যামেরা ব্যবহার করে পণ্যের বারকোড স্ক্যান করুন।
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          {videoDevices.length > 1 && (
            <Select value={selectedDeviceId} onValueChange={setSelectedDeviceId}>
              <SelectTrigger>
                <SelectValue placeholder="ক্যামেরা নির্বাচন করুন" />
              </SelectTrigger>
              <SelectContent>
                {videoDevices.map(device => (
                  <SelectItem key={device.deviceId} value={device.deviceId}>
                    {device.label || `ক্যামেরা ${videoDevices.indexOf(device) + 1}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" playsInline autoPlay muted />
          <Button onClick={handleStop} variant="outline">
            বাতিল
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
