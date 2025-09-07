import sys
import json
import os
from pptx import Presentation
from pptx.util import Inches, Pt

def generate_ppt(data):
    output_dir = "backend/output"
    os.makedirs(output_dir, exist_ok=True)

    file_path = os.path.join(output_dir, f"{data['projectName']}_floorplan.pptx")
    prs = Presentation()

    # Slide 1 - Title
    slide_layout = prs.slide_layouts[0]
    slide = prs.slides.add_slide(slide_layout)
    title = slide.shapes.title
    subtitle = slide.placeholders[1]

    title.text = "🏠 Floorplan Presentation"
    subtitle.text = f"Project: {data['projectName']}"

    # Slide 2 - Details
    slide_layout = prs.slide_layouts[1]
    slide = prs.slides.add_slide(slide_layout)
    title, content = slide.shapes.title, slide.placeholders[1]

    title.text = "Project Details"
    content.text = (
        f"Rooms: {data['rooms']}\n"
        f"Floors: {data['floors']}\n"
        f"Style: {data['style']}\n"
        f"Budget: ₹{int(data['budget'][0]):,}\n"
        f"Location: {data['location']}\n"
        f"Requirements: {data['requirements']}"
    )

    # Save PPT
    prs.save(file_path)
    return file_path

if __name__ == "_main_":
    input_data = json.loads(sys.argv[1])
    ppt_path = generate_ppt(input_data)
    print(ppt_path)  # send back to Node