class CarbonCalculator {
    // Emission factors (grams of CO2 per token)
    static emissionFactors = {
        'GPT-3.5': 0.000002,
        'GPT-4': 0.000004,
        'Claude-2': 0.000003,
        'Llama-2': 0.0000025,
        'Copilot': 0.0000035,
        'Bard': 0.000003,
        'Default': 0.0000028
    };

    // Energy consumption per token (kWh)
    static energyFactors = {
        'GPT-3.5': 0.0000008,
        'GPT-4': 0.0000016,
        'Claude-2': 0.0000012,
        'Llama-2': 0.0000010,
        'Copilot': 0.0000014,
        'Bard': 0.0000012,
        'Default': 0.0000011
    };

    static calculatePromptCO2(tokens, model = 'Default') {
        const factor = this.emissionFactors[model] || this.emissionFactors.Default;
        return tokens * factor;
    }

    static calculatePromptEnergy(tokens, model = 'Default') {
        const factor = this.energyFactors[model] || this.energyFactors.Default;
        return tokens * factor;
    }

    static calculateFootprint(prompts) {
        let totalCO2 = 0;
        let totalEnergy = 0;
        let details = [];

        prompts.forEach(prompt => {
            const co2 = this.calculatePromptCO2(prompt.tokens, prompt.model);
            const energy = this.calculatePromptEnergy(prompt.tokens, prompt.model);
            
            totalCO2 += co2;
            totalEnergy += energy;
            
            details.push({
                promptId: prompt.id,
                tokens: prompt.tokens,
                model: prompt.model,
                co2,
                energy
            });
        });

        // Convert CO2 from grams to kg
        totalCO2 = totalCO2 / 1000;

        // Calculate equivalents
        const equivalentCars = totalCO2 * 0.24; // kg CO2 per km for average car
        const equivalentTrees = totalCO2 * 50; // trees needed to absorb CO2

        return {
            totalCO2,
            totalEnergy,
            equivalentCars,
            equivalentTrees,
            details,
            breakdownByModel: this.getBreakdownByModel(details)
        };
    }

    static getBreakdownByModel(details) {
        const breakdown = {};
        
        details.forEach(detail => {
            if (!breakdown[detail.model]) {
                breakdown[detail.model] = {
                    totalCO2: 0,
                    totalEnergy: 0,
                    totalTokens: 0,
                    count: 0
                };
            }
            
            breakdown[detail.model].totalCO2 += detail.co2;
            breakdown[detail.model].totalEnergy += detail.energy;
            breakdown[detail.model].totalTokens += detail.tokens;
            breakdown[detail.model].count++;
        });

        return breakdown;
    }
}

module.exports = CarbonCalculator;