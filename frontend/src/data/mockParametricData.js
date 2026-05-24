export const PARAMETRIC_DATA = {
    // Op Amps
    "LM358": {
        mfr: "Texas Instruments",
        desc: "Dual Operational Amplifier",
        v_supply_max: "32V",
        bandwidth: "1 MHz",
        slew_rate: "0.5 V/µs",
        offset_voltage: "2 mV",
        bias_current: "45 nA",
        output_current: "40 mA",
        package: "SOIC-8",
        temperature: "-40°C to 85°C",
        rohs: "Yes",
        datasheet: "http://example.com/lm358.pdf"
    },
    "LM358-N": {
        mfr: "ON Semiconductor",
        desc: "Dual Op Amp, Low Power",
        v_supply_max: "32V",
        bandwidth: "1.1 MHz", // Diff
        slew_rate: "0.6 V/µs", // Diff
        offset_voltage: "2 mV",
        bias_current: "45 nA",
        output_current: "40 mA",
        package: "PDIP-8", // Diff
        temperature: "0°C to 70°C", // Diff
        rohs: "Yes",
        datasheet: "http://example.com/lm358n.pdf"
    },
    "TL072": {
        mfr: "STMicroelectronics",
        desc: "Low Noise JFET Dual Op Amp",
        v_supply_max: "36V",
        bandwidth: "3 MHz",
        slew_rate: "13 V/µs",
        offset_voltage: "3 mV",
        bias_current: "65 pA",
        output_current: "20 mA",
        package: "SOIC-8",
        temperature: "-40°C to 125°C",
        rohs: "Yes",
        datasheet: "http://example.com/tl072.pdf"
    },

    // Microcontrollers
    "STM32F103C8": {
        mfr: "STMicroelectronics",
        desc: "Mainstream Performance Line ARM Cortex-M3",
        core: "ARM Cortex-M3",
        clock_speed: "72 MHz",
        flash_memory: "64 KB",
        ram: "20 KB",
        adc_channels: "10x 12-bit",
        interfaces: "I2C, SPI, UART, USB",
        voltage: "2.0V - 3.6V",
        package: "LQFP-48",
        temperature: "-40°C to 85°C",
        datasheet: "http://example.com/stm32.pdf"
    },
    "STM32F401CC": {
        mfr: "STMicroelectronics",
        desc: "High Performance Access Line ARM Cortex-M4",
        core: "ARM Cortex-M4", // Diff
        clock_speed: "84 MHz", // Diff
        flash_memory: "256 KB", // Diff
        ram: "64 KB", // Diff
        adc_channels: "16x 12-bit", // Diff
        interfaces: "I2C, SPI, UART, USB",
        voltage: "1.7V - 3.6V", // Diff
        package: "UFQFPN-48", // Diff
        temperature: "-40°C to 85°C",
        datasheet: "http://example.com/stm32f4.pdf"
    },
    "ATMEGA328P": {
        mfr: "Microchip",
        desc: "8-bit AVR Microcontroller",
        core: "AVR 8-bit",
        clock_speed: "20 MHz",
        flash_memory: "32 KB",
        ram: "2 KB",
        adc_channels: "6x 10-bit",
        interfaces: "I2C, SPI, UART",
        voltage: "1.8V - 5.5V",
        package: "PDIP-28",
        temperature: "-40°C to 85°C",
        datasheet: "http://example.com/atmega328p.pdf"
    },

    // Regulators
    "LM7805": {
        mfr: "Fairchild",
        desc: "Linear Regulator 5V 1A",
        output_voltage: "5V",
        output_current: "1.5A",
        dropout_voltage: "2.0V",
        input_voltage_max: "35V",
        package: "TO-220",
        datasheet: "http://example.com/lm7805.pdf"
    },
    "LM1117-3.3": {
        mfr: "Texas Instruments",
        desc: "LDO Regulator 3.3V 800mA",
        output_voltage: "3.3V",
        output_current: "800mA",
        dropout_voltage: "1.2V",
        input_voltage_max: "15V",
        package: "SOT-223",
        datasheet: "http://example.com/lm1117.pdf"
    }
};
