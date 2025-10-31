import { useState } from "react";
import { Pie, PieChart, Cell, Legend, ResponsiveContainer } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil } from "lucide-react";

interface SadPathData {
  name: string;
  value: number;
  color: string;
}

interface SadPathChartProps {
  data: SadPathData[];
  onEdit: () => void;
  onDataChange: (newData: SadPathData[]) => void;
  isEditing: boolean;
}

export const SadPathChart = ({ data, onEdit, onDataChange, isEditing }: SadPathChartProps) => {
  const [editedData, setEditedData] = useState(data);

  const handleValueChange = (index: number, newValue: string) => {
    const updated = [...editedData];
    updated[index].value = parseInt(newValue) || 0;
    setEditedData(updated);
  };

  const handleSave = () => {
    onDataChange(editedData);
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-foreground">Sad Path Analysis</CardTitle>
          <CardDescription className="text-muted-foreground">
            Distribution of call failure reasons
          </CardDescription>
        </div>
        {!isEditing && (
          <Button
            onClick={onEdit}
            variant="outline"
            size="sm"
            className="border-border hover:bg-secondary"
          >
            <Pencil className="w-4 h-4 mr-2" />
            Edit Values
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <div className="space-y-4">
            {editedData.map((item, index) => (
              <div key={item.name} className="flex items-center gap-4">
                <div className="flex-1">
                  <Label htmlFor={`value-${index}`} className="text-sm text-muted-foreground">
                    {item.name}
                  </Label>
                  <Input
                    id={`value-${index}`}
                    type="number"
                    value={item.value}
                    onChange={(e) => handleValueChange(index, e.target.value)}
                    className="bg-input border-border mt-1"
                  />
                </div>
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
              </div>
            ))}
            <Button onClick={handleSave} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
              Save Changes
            </Button>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Legend
                wrapperStyle={{ color: "hsl(var(--muted-foreground))" }}
                formatter={(value) => <span className="text-foreground">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};
