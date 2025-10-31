import { useState, useEffect } from "react";
import { CallDurationChart } from "@/components/CallDurationChart";
import { SadPathChart } from "@/components/SadPathChart";
import { EmailDialog } from "@/components/EmailDialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const defaultCallDurationData = [
  { time: "00:00", duration: 3.2 },
  { time: "04:00", duration: 4.1 },
  { time: "08:00", duration: 5.8 },
  { time: "12:00", duration: 7.2 },
  { time: "16:00", duration: 5.5 },
  { time: "20:00", duration: 4.3 },
  { time: "24:00", duration: 3.8 },
];

const defaultSadPathData = [
  { name: "User refused to confirm identity", value: 35, color: "hsl(200, 70%, 70%)" },
  { name: "Caller Identification", value: 20, color: "hsl(200, 60%, 60%)" },
  { name: "Incorrect caller identity", value: 15, color: "hsl(200, 50%, 50%)" },
  { name: "Verbal Aggression", value: 12, color: "hsl(140, 60%, 70%)" },
  { name: "Customer Hostility", value: 8, color: "hsl(200, 40%, 55%)" },
  { name: "Assistant did not speak French", value: 5, color: "hsl(200, 40%, 45%)" },
  { name: "Unsupported Language", value: 3, color: "hsl(200, 40%, 40%)" },
  { name: "Assistant did not speak Spanish", value: 2, color: "hsl(200, 30%, 35%)" },
];

const Index = () => {
  const [callDurationData] = useState(defaultCallDurationData);
  const [sadPathData, setSadPathData] = useState(defaultSadPathData);
  const [isEditing, setIsEditing] = useState(false);
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [pendingData, setPendingData] = useState<any>(null);
  const [previousData, setPreviousData] = useState<any>(null);
  const [currentEmail, setCurrentEmail] = useState<string>("");
  const { toast } = useToast();

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleDataChange = async (newData: any) => {
    setPendingData(newData);
    setIsEditing(false);
    
    // Check if user has saved data before
    if (!currentEmail) {
      setShowEmailDialog(true);
    } else {
      // Check for previous data
      const { data: existingData } = await supabase
        .from("chart_customizations")
        .select("*")
        .eq("email", currentEmail)
        .eq("chart_type", "sad_path")
        .maybeSingle();

      if (existingData) {
        setPreviousData(existingData.chart_data);
        setShowEmailDialog(true);
      } else {
        await saveData(currentEmail, newData);
      }
    }
  };

  const saveData = async (email: string, data: any) => {
    try {
      const { error } = await supabase
        .from("chart_customizations")
        .upsert({
          email,
          chart_type: "sad_path",
          chart_data: data,
        }, {
          onConflict: "email,chart_type"
        });

      if (error) throw error;

      setSadPathData(data);
      setCurrentEmail(email);
      setShowEmailDialog(false);
      setPendingData(null);
      setPreviousData(null);

      toast({
        title: "Success!",
        description: "Your custom values have been saved.",
      });
    } catch (error) {
      console.error("Error saving data:", error);
      toast({
        title: "Error",
        description: "Failed to save your data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleEmailSubmit = async (email: string) => {
    if (pendingData) {
      await saveData(email, pendingData);
    }
  };

  // Load saved data on mount if user has been here before
  useEffect(() => {
    const loadSavedData = async () => {
      const savedEmail = localStorage.getItem("userEmail");
      if (savedEmail) {
        setCurrentEmail(savedEmail);
        const { data } = await supabase
          .from("chart_customizations")
          .select("*")
          .eq("email", savedEmail)
          .eq("chart_type", "sad_path")
          .maybeSingle();

        if (data && data.chart_data) {
          setSadPathData(data.chart_data as typeof defaultSadPathData);
        }
      }
    };

    loadSavedData();
  }, []);

  // Save email to localStorage when set
  useEffect(() => {
    if (currentEmail) {
      localStorage.setItem("userEmail", currentEmail);
    }
  }, [currentEmail]);

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
            Voice Agent Analytics
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Real-time insights into your voice AI agent performance
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CallDurationChart data={callDurationData} />
          <SadPathChart
            data={sadPathData}
            onEdit={handleEditClick}
            onDataChange={handleDataChange}
            isEditing={isEditing}
          />
        </div>
      </div>

      <EmailDialog
        open={showEmailDialog}
        onOpenChange={setShowEmailDialog}
        onSubmit={handleEmailSubmit}
        previousData={previousData}
      />
    </div>
  );
};

export default Index;
