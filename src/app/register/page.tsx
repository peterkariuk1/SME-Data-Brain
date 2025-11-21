"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Logo } from "@/components/logo";
import { User, Briefcase, ChevronRight, Mic, MicOff, Video, VideoOff, Camera, Loader2, Play, Pause, Trash2 } from "lucide-react";

const businessTypes = [
  "Retail",
  "Restaurant",
  "Service Provider",
  "E-commerce",
  "Health & Wellness",
  "Manufacturing",
  "Other"
];

const registrationSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters."),
  email: z.string().email("Invalid email address."),
  phoneNumber: z.string().min(10, "Phone number seems too short."),
  businessName: z.string().min(2, "Business name must be at least 2 characters."),
  businessType: z.string({ required_error: "Please select a business type." }),
  otherBusinessType: z.string().optional(),
  paybillOrTill: z.string().min(3, "This field seems too short."),
  businessDescriptionText: z.string().optional(),
}).refine(data => data.businessType !== "Other" || !!data.otherBusinessType, {
  message: "Please specify your business type",
  path: ["otherBusinessType"],
});

type RegistrationFormValues = z.infer<typeof registrationSchema>;

export default function RegistrationPage() {
  const [activeMediaTab, setActiveMediaTab] = useState<"text" | "audio" | "camera">("text");
  const [otherBusinessTypeVisible, setOtherBusinessTypeVisible] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [hasCameraPermission, setHasCameraPermission] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  const { control, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
  });

  const businessType = watch("businessType");

  useEffect(() => {
    setOtherBusinessTypeVisible(businessType === "Other");
  }, [businessType]);

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        const audioUrl = URL.createObjectURL(audioBlob);
        setAudioUrl(audioUrl);
      };
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      toast({
        variant: "destructive",
        title: "Microphone Access Denied",
        description: "Please enable microphone permissions in your browser settings.",
      });
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleDeleteAudio = () => {
    setAudioUrl(null);
  }

  const toggleCamera = useCallback(async () => {
    if (activeMediaTab === 'camera') {
      if (videoRef.current?.srcObject) {
         // Turn off camera
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      } else {
        // Turn on camera
         try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            setHasCameraPermission(true);
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (error) {
            console.error('Error accessing camera:', error);
            setHasCameraPermission(false);
            toast({
                variant: 'destructive',
                title: 'Camera Access Denied',
                description: 'Please enable camera permissions in your browser settings.',
            });
        }
      }
    }
  }, [activeMediaTab, toast]);


  useEffect(() => {
    if (activeMediaTab === 'camera') {
      toggleCamera();
    }
    return () => {
      // Cleanup: stop camera when tab changes or component unmounts
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
      }
    };
  }, [activeMediaTab, toggleCamera]);


  const onSubmit = async (data: RegistrationFormValues) => {
    // Here you would typically send the data to your backend
    console.log({ ...data, audioUrl });
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API call
    toast({
      title: "Registration Successful!",
      description: "Welcome! We're redirecting you to your dashboard.",
    });
     // In a real app, you'd use Next.js router to push to the dashboard.
     window.location.href = '/dashboard';
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-6">
      <Link href="/" className="mb-8">
        <Logo />
      </Link>
      <Card className="w-full max-w-3xl">
        <CardHeader>
          <CardTitle>Create Your Account</CardTitle>
          <CardDescription>Join SME DataBrain and unlock AI-powered insights for your business.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            
            {/* Business Owner Section */}
            <section>
              <h2 className="text-lg font-semibold flex items-center gap-2 mb-4 text-primary"><User /> Business Owner/Manager</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fullName">Full Name</Label>
                  <Controller name="fullName" control={control} render={({ field }) => <Input id="fullName" placeholder="e.g., Jane Doe" {...field} />} />
                  {errors.fullName && <p className="text-sm text-destructive mt-1">{errors.fullName.message}</p>}
                </div>
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Controller name="email" control={control} render={({ field }) => <Input id="email" type="email" placeholder="you@company.com" {...field} />} />
                  {errors.email && <p className="text-sm text-destructive mt-1">{errors.email.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="phoneNumber">Phone Number</Label>
                  <Controller name="phoneNumber" control={control} render={({ field }) => <Input id="phoneNumber" type="tel" placeholder="+254 712 345 678" {...field} />} />
                  {errors.phoneNumber && <p className="text-sm text-destructive mt-1">{errors.phoneNumber.message}</p>}
                </div>
              </div>
            </section>

            {/* Business Details Section */}
            <section>
              <h2 className="text-lg font-semibold flex items-center gap-2 mb-4 text-primary"><Briefcase /> Business Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="businessName">Business Name</Label>
                  <Controller name="businessName" control={control} render={({ field }) => <Input id="businessName" placeholder="e.g., Acme Inc." {...field} />} />
                  {errors.businessName && <p className="text-sm text-destructive mt-1">{errors.businessName.message}</p>}
                </div>
                <div>
                  <Label htmlFor="businessType">Business Type</Label>
                   <Controller
                      name="businessType"
                      control={control}
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger id="businessType">
                            <SelectValue placeholder="Select a type" />
                          </SelectTrigger>
                          <SelectContent>
                            {businessTypes.map(type => (
                              <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  {errors.businessType && <p className="text-sm text-destructive mt-1">{errors.businessType.message}</p>}
                </div>
                {otherBusinessTypeVisible && (
                  <div className="sm:col-span-2">
                    <Label htmlFor="otherBusinessType">Specify Business Type</Label>
                    <Controller name="otherBusinessType" control={control} render={({ field }) => <Input id="otherBusinessType" placeholder="e.g., Tech Startup" {...field} />} />
                    {errors.otherBusinessType && <p className="text-sm text-destructive mt-1">{errors.otherBusinessType.message}</p>}
                  </div>
                )}
                <div className="sm:col-span-2">
                  <Label htmlFor="paybillOrTill">Paybill or Till Number</Label>
                  <Controller name="paybillOrTill" control={control} render={({ field }) => <Input id="paybillOrTill" placeholder="e.g., 123456" {...field} />} />
                  {errors.paybillOrTill && <p className="text-sm text-destructive mt-1">{errors.paybillOrTill.message}</p>}
                </div>
              </div>
            </section>
            
            {/* Multi-media Input Section */}
            <section>
               <h2 className="text-lg font-semibold flex items-center gap-2 mb-4 text-primary">Tell Us About Your Business</h2>
                <div className="rounded-lg border bg-card">
                  <div className="flex border-b">
                    <button type="button" onClick={() => setActiveMediaTab("text")} className={`flex-1 p-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${activeMediaTab === 'text' ? 'bg-muted text-primary' : 'hover:bg-muted/50'}`}>Text</button>
                    <button type="button" onClick={() => setActiveMediaTab("audio")} className={`flex-1 p-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${activeMediaTab === 'audio' ? 'bg-muted text-primary' : 'hover:bg-muted/50'}`}>Audio</button>
                    <button type="button" onClick={() => setActiveMediaTab("camera")} className={`flex-1 p-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${activeMediaTab === 'camera' ? 'bg-muted text-primary' : 'hover:bg-muted/50'}`}>Camera/Video</button>
                  </div>
                  <div className="p-4">
                    {activeMediaTab === 'text' && (
                       <Controller name="businessDescriptionText" control={control} render={({ field }) => (
                         <Textarea placeholder="Describe your business goals, target audience, and what makes you unique." className="min-h-[150px]" {...field} />
                       )} />
                    )}
                    {activeMediaTab === 'audio' && (
                      <div className="flex flex-col items-center justify-center gap-4 min-h-[150px]">
                        {!audioUrl ? (
                          <>
                            <p className="text-sm text-muted-foreground text-center">Record a short audio description of your business.</p>
                            <Button type="button" variant="outline" size="lg" onClick={isRecording ? handleStopRecording : handleStartRecording} className="w-40">
                              {isRecording ? <><MicOff className="mr-2" /> Stop Recording</> : <><Mic className="mr-2" /> Start Recording</>}
                            </Button>
                             {isRecording && <p className="text-sm text-primary flex items-center gap-2"><Loader2 className="animate-spin h-4 w-4" /> Recording...</p>}
                          </>
                        ) : (
                          <div className="w-full space-y-3">
                            <p className="text-sm font-medium text-center">Your audio recording:</p>
                            <audio src={audioUrl} controls className="w-full" />
                            <Button type="button" variant="destructive" size="sm" onClick={handleDeleteAudio} className="w-full">
                              <Trash2 className="mr-2 h-4 w-4"/> Delete and re-record
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                    {activeMediaTab === 'camera' && (
                        <div className="flex flex-col items-center justify-center gap-4 min-h-[150px]">
                            <div className="w-full aspect-video bg-muted rounded-md overflow-hidden relative flex items-center justify-center">
                               <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                               {!hasCameraPermission && <p className="text-destructive text-sm p-4">Camera access is required.</p>}
                            </div>
                            {!hasCameraPermission && (
                                <Alert variant="destructive">
                                    <AlertTitle>Camera Access Required</AlertTitle>
                                    <AlertDescription>
                                        Please allow camera access to use this feature. You may need to grant permission in your browser's settings.
                                    </AlertDescription>
                                </Alert>
                            )}
                            <div className="flex gap-2">
                                <Button type="button" variant="outline" onClick={toggleCamera}>
                                    {videoRef.current?.srcObject ? <VideoOff className="mr-2"/> : <Video className="mr-2"/>}
                                    {videoRef.current?.srcObject ? 'Turn Off Camera' : 'Start Camera'}
                                </Button>
                                <Button type="button" disabled={!videoRef.current?.srcObject}>
                                    <Camera className="mr-2"/> Take Picture
                                </Button>
                            </div>
                        </div>
                    )}
                  </div>
                </div>
            </section>

            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  Complete Registration <ChevronRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
