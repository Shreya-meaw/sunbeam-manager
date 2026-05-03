import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Upload } from "lucide-react";

const SmartUpload = () => (
  <ToolPageLayout titleKey="tool.smartUpload.title" descKey="tool.smartUpload.desc" icon={<Upload className="h-6 w-6" />}>
    <div className="rounded-lg border border-dashed border-border bg-card/50 p-12 text-center">
      <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
      <p className="text-muted-foreground">Drag and drop files here for automated threat detection and analysis.</p>
    </div>
  </ToolPageLayout>
);

export default SmartUpload;
