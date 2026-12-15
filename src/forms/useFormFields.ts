import type { FormEvent } from 'react';
import { useValidation, type Issues } from './validation';

// Keep only error codes in React state, never credentials or contact values.
function inspect(form:HTMLFormElement) {
  const issues:Issues={};
  const controls=form.querySelectorAll<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>('[required]');
  for(const field of controls){
    if(field.disabled)continue;
    if(!field.value.trim())issues[field.name]='required';
    else if(field.validity.typeMismatch)issues[field.name]='email';
    else if(field.name==='code'&&!/^\d{6}$/.test(field.value))issues.code='code';
  }
  const password=form.elements.namedItem('new');
  const confirmation=form.elements.namedItem('confirm');
  if(password instanceof HTMLInputElement && confirmation instanceof HTMLInputElement){
    const value=password.value;
    if(value && (value.length<12 || !/[a-z]/.test(value) || !/[A-Z]/.test(value)
      || !/[0-9]/.test(value) || !/[!-/:-@[-`{-~]/.test(value)))issues.new='strength';
    if(confirmation.value && value!==confirmation.value)issues.confirm='mismatch';
  }
  return issues;
}

export function useFormFields(){
  const validation=useValidation();
  function onInput(e:FormEvent<HTMLFormElement>){
    if(validation.attempted)validation.setLive(inspect(e.currentTarget));
  }
  return {...validation,formProps:{noValidate:true,onInput},
    valid:(form:HTMLFormElement)=>validation.check(form,undefined,inspect(form))};
}
