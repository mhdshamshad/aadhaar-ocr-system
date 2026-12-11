import type { AadhaarData } from "../types";


function Field({
  label,
  value,
  wide = false,
}: {
  label: string;
  value: string | null;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-medium text-foreground">
        {value ?? <span className="font-normal italic text-muted-foreground">Not detected</span>}
      </dd>
    </div>
  );
}

export default function Result({ data }:{ data :AadhaarData}) {
    const { name ,gender ,dob ,uid ,mobile ,address ,pincode  } = data; 
    
  return (
     <div className="mt-8 space-y-6" aria-live="polite">
      <section className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-foreground">Extracted details</h2>
        </div>
        <dl className="grid gap-5 sm:grid-cols-2">
          <Field label="Name" value={name} />
          <Field label="Aadhaar number" value={uid} />
          <Field label="Date of birth" value={dob} />
          <Field label="Gender" value={gender} />
          <Field label="Address" value={address} wide />
          <Field label="Pincode" value={pincode} />
          <Field label="Mobile number" value={mobile} />
        </dl>
      </section>
    </div>
  )
}
