from jinja2 import Template

QUOTE_TEMPLATE = """
<!DOCTYPE html>
<html>
<body>
    <p>Dear Sales Team,</p>
    <p>We would like to request a formal quotation and current lead-time information for the following components:</p>
    <table border="1" style="border-collapse: collapse; width: 100%;">
        <thead>
            <tr style="background-color: #f2f2f2;">
                <th>Part Number</th>
                <th>Manufacturer</th>
                <th>Description</th>
                <th>Qty Required</th>
            </tr>
        </thead>
        <tbody>
            {% for item in items %}
            <tr>
                <td>{{ item.pn }}</td>
                <td>{{ item.mfr }}</td>
                <td>{{ item.desc }}</td>
                <td>{{ item.qty or 'MOQ' }}</td>
            </tr>
            {% endfor %}
        </tbody>
    </table>
    <p>Please include datasheets where available.</p>
    <p>Best regards,<br>AI Power Engineering System</p>
</body>
</html>
"""

COLLEAGUE_TEMPLATE = """
<!DOCTYPE html>
<html>
<body>
    <p>Hi Team,</p>
    <p>I've selected the following components for the new design. Please review technical suitability.</p>
    
    {% set has_risk = false %}
    {% for item in items %}
        {% if item.status in ['OBSOLETE', 'EOL', 'NRFND'] %}
            {% set has_risk = true %}
        {% endif %}
    {% endfor %}

    {% if has_risk %}
    <div style="border: 2px solid #800000; background-color: #ffe6e6; padding: 10px; margin-bottom: 15px;">
        <strong style="color: #800000; font-size: 16px;">⚠️ WARNING: High Risk Items Included</strong>
        <p>This list contains components that are OBSOLETE, EOL, or Not Recommended for New Designs.</p>
    </div>
    {% endif %}

    <table border="1" style="border-collapse: collapse; width: 100%;">
        <thead>
            <tr style="background-color: #e0f7fa;">
                <th>Part Number</th>
                <th>Description</th>
                <th>Status</th>
                <th>Datasheet</th>
            </tr>
        </thead>
        <tbody>
            {% for item in items %}
            <tr>
                <td>{{ item.pn }}</td>
                <td>{{ item.desc }}</td>
                <td style="
                    {% if item.status == 'ACTIVE' %} color: green; font-weight: bold;
                    {% elif item.status == 'OBSOLETE' %} color: #800000; font-weight: bold;
                    {% elif item.status == 'EOL' %} color: #FF8C00; font-weight: bold;
                    {% else %} color: blue; {% endif %}
                ">
                    {{ item.status }}
                </td>
                <td>
                    {% if item.datasheet %}
                        <a href="{{ item.datasheet }}" target="_blank">Link</a>
                    {% else %}
                        N/A
                    {% endif %}
                </td>
            </tr>
            {% endfor %}
        </tbody>
    </table>
    <p>Let's discuss this in the next sync.</p>
</body>
</html>
"""
