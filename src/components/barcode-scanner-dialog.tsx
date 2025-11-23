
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
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const { toast } = useToast();
  const codeReaderRef = useRef(new BrowserMultiFormatReader());
  const controlsRef = useRef<IScannerControls | null>(null);

  const resetScanner = () => {
    if (controlsRef.current) {
        controlsRef.current.stop();
        controlsRef.current = null;
    }
    const codeReader = codeReaderRef.current;
    if(codeReader) {
        codeReader.reset();
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    if (open) {
      const initializeScanner = async () => {
        try {
          const devices = await codeReaderRef.current.listVideoInputDevices();
          setVideoDevices(devices);
          if (devices.length > 0) {
            // Try to find a back camera
            const backCamera = devices.find(device => device.label.toLowerCase().includes('back'));
            if (backCamera) {
              setSelectedDeviceId(backCamera.deviceId);
            } else {
              setSelectedDeviceId(devices[0].deviceId);
            }
          } else {
             toast({ variant: 'destructive', title: 'ক্যামেরা পাওয়া যায়নি', description: 'কোনো ব্যবহারযোগ্য ক্যামেরা ডিভাইস খুঁজে পাওয়া যায়নি।' });
             onOpenChange(false);
          }
        } catch (err) {
          console.error("Camera access error:", err);
          let message = 'ক্যামেরা অ্যাক্সেস করা যায়নি। অনুগ্রহ করে অনুমতি পরীক্ষা করুন।';
          if (err instanceof Error) {
            message = err.message;
          }
          toast({ variant: 'destructive', title: 'ক্যামেরা অ্যাক্সেস ত্রুটি', description: message });
          onOpenChange(false);
        }
      };
      initializeScanner();
    } else {
      resetScanner();
    }

    return () => {
        resetScanner();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (open && selectedDeviceId && videoRef.current) {
      resetScanner(); // Reset previous stream before starting a new one
      const codeReader = codeReaderRef.current;
      codeReader.decodeFromVideoDevice(selectedDeviceId, videoRef.current, (result, error, controls) => {
        if (result) {
            onScan(result.getText());
        }
        if (error && !(error instanceof NotFoundException)) {
            console.error('বারকোড ডিকোড ত্রুটি:', error);
            // Don't toast on every frame error, could be annoying
        }
        if (controls && !controlsRef.current) {
            controlsRef.current = controls;
        }
      }).catch(err => {
        console.error("ক্যামেরা দিয়ে ডিকোড করতে সমস্যা:", err);
        toast({ variant: "destructive", title: "ক্যামেরা ত্রুটি", description: "ক্যামেরা চালু করা যায়নি বা অন্য কোনো সমস্যা হয়েছে।" });
        onOpenChange(false);
      });
    }
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, selectedDeviceId]);

  const handleStop = () => {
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
          <div className="relative w-full aspect-video rounded-md bg-muted overflow-hidden">
             <video ref={videoRef} className="w-full h-full object-cover" playsInline autoPlay muted />
             <div className="absolute inset-0 border-[3px] border-red-500/70 rounded-md" style={{
                 clipPath: 'polygon(0% 0%, 0% 25%, 5% 25%, 5% 5%, 25% 5%, 25% 0%, 75% 0%, 75% 5%, 95% 5%, 95% 25%, 100% 25%, 100% 75%, 95% 75%, 95% 95%, 75% 95%, 75% 100%, 25% 100%, 25% 95%, 5% 95%, 5% 75%, 0% 75%)'
             }}></div>
          </div>
          <Button onClick={handleStop} variant="outline">
            বাতিল
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
