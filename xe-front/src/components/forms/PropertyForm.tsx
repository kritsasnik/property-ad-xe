import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { propertySchema } from '../../types/propertySchema';
import type { PropertyFormData } from '../../types/propertySchema';
import type { AutocompleteResult } from '../../types';
import { Input, Select, Textarea, Button, Autocomplete } from '../ui';
import { createProperty } from '../../services/api';

const TYPE_OPTIONS = [
  { value: 'rent', label: 'Rent' },
  { value: 'buy', label: 'Buy' },
  { value: 'exchange', label: 'Exchange' },
  { value: 'donation', label: 'Donation' },
];

export function PropertyForm() {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PropertyFormData>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      title: '',
      type: undefined,
      area: '',
      placeId: '',
      price: undefined,
      description: '',
    },
  });

  // Watch area value from form state (single source of truth)
  const areaValue = watch('area');

  // When user types, update area and clear placeId
  const handleAreaChange = (value: string) => {
    setValue('area', value);
    setValue('placeId', ''); // Clear placeId when typing
  };

  // When user selects from dropdown, set both area and placeId
  const handleAreaSelect = (result: AutocompleteResult) => {
    const displayText = `${result.mainText}, ${result.secondaryText}`;
    setValue('area', displayText, { shouldValidate: true });
    setValue('placeId', result.placeId, { shouldValidate: true });
  };

  const onSubmit = async (data: PropertyFormData) => {
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      await createProperty(data);
      setSubmitSuccess(true);
      reset();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Something went wrong');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {submitError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          {submitError}
        </div>
      )}

      {submitSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md">
          Property ad created successfully!
        </div>
      )}

      <Input
        label="Title"
        placeholder="Classified title up to 155 chars"
        error={errors.title?.message}
        required
        {...register('title')}
      />

      <Select
        label="Type"
        placeholder="Select type"
        options={TYPE_OPTIONS}
        error={errors.type?.message}
        required
        {...register('type')}
      />

      <Autocomplete
        label="Area"
        placeholder="Type in the property's area"
        value={areaValue}
        onChange={handleAreaChange}
        onSelect={handleAreaSelect}
        error={errors.area?.message || errors.placeId?.message}
        required
      />

      <Input
        label="Price in Euros"
        type="number"
        placeholder="Amount"
        error={errors.price?.message}
        required
        {...register('price', { valueAsNumber: true })}
      />

      <Textarea
        label="Extra description"
        placeholder="Type here"
        rows={4}
        {...register('description')}
      />

      <Button type="submit" isLoading={isSubmitting}>
        Submit
      </Button>
    </form>
  );
}
