"use client";

import { useMemo, useState } from "react";
import { format, type SqlLanguage } from "sql-formatter";
import { Label, Select, Textarea } from "@/components/ui/Field";
import { CopyButton } from "@/components/ui/CopyButton";
import { Alert } from "@/components/ui/Alert";
import { TwoCol } from "@/components/tools/TwoCol";

const dialects: [SqlLanguage, string][] = [
  ["sql", "Standard SQL"],
  ["postgresql", "PostgreSQL"],
  ["mysql", "MySQL"],
  ["sqlite", "SQLite"],
  ["transactsql", "SQL Server"],
  ["plsql", "Oracle PL/SQL"],
  ["bigquery", "BigQuery"],
  ["snowflake", "Snowflake"],
];

export default function SqlFormatter() {
  const [input, setInput] = useState(
    "select id, name, count(*) as orders from users u join orders o on o.user_id = u.id where u.active = true group by id, name order by orders desc limit 10;",
  );
  const [language, setLanguage] = useState<SqlLanguage>("sql");
  const [keywordCase, setKeywordCase] = useState<"upper" | "lower" | "preserve">("upper");

  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: "", error: null };
    try {
      return { output: format(input, { language, keywordCase }), error: null };
    } catch (e) {
      return { output: "", error: e instanceof Error ? e.message : "Could not format" };
    }
  }, [input, language, keywordCase]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:max-w-md">
        <div>
          <Label htmlFor="sql-dialect">Dialect</Label>
          <Select id="sql-dialect" value={language} onChange={(e) => setLanguage(e.target.value as SqlLanguage)}>
            {dialects.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="sql-case">Keywords</Label>
          <Select id="sql-case" value={keywordCase} onChange={(e) => setKeywordCase(e.target.value as typeof keywordCase)}>
            <option value="upper">UPPERCASE</option>
            <option value="lower">lowercase</option>
            <option value="preserve">As written</option>
          </Select>
        </div>
      </div>
      <TwoCol>
        <div>
          <Label htmlFor="sql-input">SQL</Label>
          <Textarea id="sql-input" value={input} onChange={(e) => setInput(e.target.value)} className="min-h-72" />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <Label className="mb-0">Formatted</Label>
            <CopyButton value={output} label="Copy" />
          </div>
          {error ? (
            <Alert variant="error">{error}</Alert>
          ) : (
            <Textarea readOnly aria-label="Formatted SQL" value={output} className="min-h-72" />
          )}
        </div>
      </TwoCol>
    </div>
  );
}
