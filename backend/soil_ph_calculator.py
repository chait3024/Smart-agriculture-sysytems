import math
from crop_data import crop_pH_ranges, soil_factors

def calculate_pH_adjustment(current_pH, crop, soil_type, area_sqm, solution_concentration):
    # Get the ideal pH range for the crop
    pH_min, pH_max = crop_pH_ranges.get(crop, (6.0, 6.5))

    # Decide adjustment
    if current_pH < pH_min:
        adjustment = "alkalize"
        target_pH = pH_max
    elif current_pH > pH_max:
        adjustment = "acidify"
        target_pH = pH_min
    else:
        return {
            "message": f"No adjustment needed. Current pH {current_pH} is within the range {pH_min}-{pH_max}."
        }

    # Factor for soil type
    soil_factor = soil_factors.get(soil_type, 1.0)

    # Basic formula (simplified model)
    volume_ml = math.ceil(area_sqm * soil_factor * 10 / max(solution_concentration, 1))

    # Instructions
    instructions = f"To {adjustment} the soil to around pH {target_pH}, apply {volume_ml} mL of solution evenly over {area_sqm} m²."

    return {
        "target_pH": target_pH,
        "adjustment": adjustment,
        "volume_mL": volume_ml,
        "instructions": instructions,
    }
