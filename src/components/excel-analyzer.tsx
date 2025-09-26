
"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileUp, Loader, BarChart2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

// Mock data to simulate analysis
const mockAnalysis = {
  fileName: "Q1_Sales_Report.xlsx",
  totalRevenue: 125430.50,
  totalTransactions: 432,
  averageSale: 290.35,
  chartData: [
    { month: "January", revenue: 35200 },
    { month: "February", revenue: 41300 },
    { month: "March", revenue: 48930.50 },
  ],
};

const formatCurrency = (value: number) => `GHS ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-background p-2 shadow-sm text-sm">
          <p className="font-bold mb-1">{label}</p>
          <p className="text-primary">{`Revenue: ${formatCurrency(payload[0].value)}`}</p>
        </div>
      );
    }
    return null;
  };

export function ExcelAnalyzer() {
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<typeof mockAnalysis | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      toast({
        variant: "destructive",
        title: "Invalid File Type",
        description: "Please upload a valid Excel file (.xlsx or .xls).",
      });
      return;
    }
    
    setFileName(file.name);
    setIsLoading(true);
    setAnalysisResult(null);

    // Simulate backend analysis
    setTimeout(() => {
      setAnalysisResult(mockAnalysis);
      setIsLoading(false);
      toast({
        title: "Analysis Complete",
        description: `${file.name} has been successfully analyzed.`,
      });
    }, 2000);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
            <FileUp className="text-primary"/> Excel Data Analyzer
        </CardTitle>
        <CardDescription>
          Upload an Excel file to automatically analyze data and generate insights.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!analysisResult && (
             <div 
                className="border-2 border-dashed border-muted-foreground/50 rounded-lg p-12 text-center cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={handleUploadClick}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".xlsx, .xls"
                    disabled={isLoading}
                />
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center gap-2 text-primary">
                        <Loader className="h-8 w-8 animate-spin" />
                        <p className="font-semibold">Analyzing "{fileName}"...</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                        <FileUp className="h-8 w-8" />
                        <p className="font-semibold">Click to upload or drag & drop an Excel file</p>
                        <p className="text-sm">Supported formats: .xlsx, .xls</p>
                    </div>
                )}
            </div>
        )}
        
        {analysisResult && (
            <div className="space-y-6">
                <div>
                    <h3 className="font-semibold">Analysis for: <span className="font-mono text-primary">{analysisResult.fileName}</span></h3>
                </div>
                 <div className="grid gap-4 md:grid-cols-3">
                    <Card className="bg-muted/50">
                        <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Revenue</CardTitle></CardHeader>
                        <CardContent><div className="text-2xl font-bold">{formatCurrency(analysisResult.totalRevenue)}</div></CardContent>
                    </Card>
                    <Card className="bg-muted/50">
                        <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Transactions</CardTitle></CardHeader>
                        <CardContent><div className="text-2xl font-bold">{analysisResult.totalTransactions}</div></CardContent>
                    </Card>
                    <Card className="bg-muted/50">
                        <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Average Sale Value</CardTitle></CardHeader>
                        <CardContent><div className="text-2xl font-bold">{formatCurrency(analysisResult.averageSale)}</div></CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2"><BarChart2/>Monthly Revenue</CardTitle>
                    </CardHeader>
                    <CardContent>
                         <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={analysisResult.chartData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="month" tickLine={false} axisLine={false} stroke="#888" fontSize={12} />
                                    <YAxis tickLine={false} axisLine={false} stroke="#888" fontSize={12} tickFormatter={(v) => formatCurrency(v)} />
                                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--accent))' }}/>
                                    <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
                <div className="text-right">
                    <Button variant="outline" onClick={() => setAnalysisResult(null)}>Analyze Another File</Button>
                </div>
            </div>
        )}

      </CardContent>
    </Card>
  );
}
