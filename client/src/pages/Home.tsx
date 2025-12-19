import { useState } from 'react';
import { useLocation } from 'wouter';
import { useCreateJob, useJobs } from '@/hooks/use-jobs';
import { PageHeader } from '@/components/PageHeader';
import { UploadZone } from '@/components/UploadZone';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowRight, History } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data: jobs, isLoading: isLoadingHistory } = useJobs();
  const { mutate: createJob, isPending } = useCreateJob();
  
  const [fileSLA, setFileSLA] = useState<File | null>(null);
  const [fileOps, setFileOps] = useState<File | null>(null);

  const handleProcess = () => {
    if (!fileSLA || !fileOps) {
      toast({
        title: "Files Missing",
        description: "Please upload both required Excel files to proceed.",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append('sla_file', fileSLA);
    formData.append('ops_file', fileOps);

    createJob(formData, {
      onSuccess: (job) => {
        toast({
          title: "Processing Started",
          description: "Your data is being analyzed. Redirecting to dashboard...",
        });
        setLocation(`/jobs/${job.id}`);
      },
      onError: (err) => {
        toast({
          title: "Error",
          description: err.message,
          variant: "destructive",
        });
      }
    });
  };

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        <PageHeader 
          title="Data Intelligence Pipeline" 
          subtitle="Upload your operational data to generate insights, charts, and consolidated reports."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Upload Section - Takes up 2 columns */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-lg bg-gradient-to-br from-white to-gray-50 dark:from-card dark:to-card/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">1</span>
                  Upload Data Sources
                </CardTitle>
                <CardDescription>
                  Require Excel files (.xlsx) or CSV format.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <UploadZone 
                    label="SLA Mercado Livre" 
                    description="Upload the LogManager export"
                    file={fileSLA}
                    onFileSelect={setFileSLA}
                  />
                  <UploadZone 
                    label="Operacional (Gestão Interna)" 
                    description="Upload internal management sheet"
                    file={fileOps}
                    onFileSelect={setFileOps}
                  />
                </div>

                <div className="pt-4 border-t flex justify-end">
                  <Button 
                    size="lg"
                    className="w-full md:w-auto font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
                    onClick={handleProcess}
                    disabled={isPending || !fileSLA || !fileOps}
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Initializing...
                      </>
                    ) : (
                      <>
                        Start Processing Pipeline
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </Button>
                </div>

              </CardContent>
            </Card>

            {/* Feature Highlights (Static) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { title: "Automated Cleaning", desc: "Removes duplicates and formats dates instantly." },
                { title: "SLA Validation", desc: "Cross-references delivery times with deadlines." },
                { title: "Smart Export", desc: "Generates formatted CSVs for your dashboard." }
              ].map((feature, i) => (
                <div key={i} className="bg-card p-4 rounded-xl border shadow-sm">
                  <h3 className="font-semibold text-foreground">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* History Sidebar - Takes up 1 column */}
          <div className="space-y-6">
            <Card className="h-full border-none shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <History className="w-5 h-5 text-muted-foreground" />
                  Recent Jobs
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingHistory ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-8 h-8 text-primary/30 animate-spin" />
                  </div>
                ) : jobs && jobs.length > 0 ? (
                  <div className="space-y-3">
                    {jobs.slice(0, 10).map((job) => (
                      <div 
                        key={job.id}
                        className="group flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 border border-transparent hover:border-border transition-all cursor-pointer"
                        onClick={() => setLocation(`/jobs/${job.id}`)}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-muted-foreground">#{job.id}</span>
                            <span className="text-sm font-medium text-foreground truncate">
                              Batch Processing
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {job.createdAt ? format(new Date(job.createdAt), "MMM d, h:mm a") : "Just now"}
                          </p>
                        </div>
                        <StatusBadge status={job.status} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 px-4">
                    <div className="w-12 h-12 bg-muted rounded-full mx-auto flex items-center justify-center mb-3">
                      <History className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground">No processing history yet.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}
