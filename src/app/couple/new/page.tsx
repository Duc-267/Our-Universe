import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { FormSubmitButton } from "@/components/form-submit-button";
import { Pet } from "@/components/pet";
import { ANIMALS, ANIMAL_LABELS } from "@/features/pets/animals";
import { createCouple } from "@/features/couple/actions";
import { currentCoupleId, requireUser } from "@/lib/auth";

export default async function NewCouplePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { supabase, userId } = await requireUser();
  if (await currentCoupleId(supabase, userId)) redirect("/universe");
  const { error } = await searchParams;

  return (
    <AuthShell>
      <div className="form-wrap">
        <h1>Name your home</h1>
        <p className="form-intro">Start a private space for the two of you.</p>
        {error && <p className="form-error" role="alert">
          {error === "invalid" ? "Check the name, date, and timezone." : "Could not create your home. Please try again."}
        </p>}
        <form action={createCouple} className="form-stack">
          <label htmlFor="name">Couple or home name</label>
          <input id="name" name="name" maxLength={80} required />
          <label htmlFor="relationship_start_date">Relationship start date</label>
          <input id="relationship_start_date" name="relationship_start_date" type="date" required />
          <label htmlFor="nickname">Your nickname <span className="optional">(optional)</span></label>
          <input id="nickname" name="nickname" maxLength={80} />
          <fieldset className="animal-picker">
            <legend>Your animal</legend>
            <div className="animal-picker-row">
              {ANIMALS.map((animal) => (
                <label key={animal} className="animal-choice">
                  <input type="radio" name="animal" value={animal} defaultChecked={animal === "duck"} />
                  <span className="animal-choice-art" aria-hidden="true">
                    <Pet animal={animal} pose="look" cheer={null} />
                  </span>
                  <span>{ANIMAL_LABELS[animal]}</span>
                </label>
              ))}
            </div>
            <p className="field-help">Your partner picks their own when they join.</p>
          </fieldset>
          <label htmlFor="timezone">Your shared timezone</label>
          <input id="timezone" name="timezone" defaultValue="UTC" list="timezones" required />
          <datalist id="timezones">
            <option value="UTC" />
            <option value="Asia/Bangkok" />
            <option value="Asia/Ho_Chi_Minh" />
            <option value="Europe/London" />
            <option value="America/New_York" />
          </datalist>
          <p className="field-help">Enter an IANA timezone, such as Asia/Bangkok.</p>
          <FormSubmitButton pendingLabel="Creating home…">Create our space</FormSubmitButton>
        </form>
      </div>
    </AuthShell>
  );
}
