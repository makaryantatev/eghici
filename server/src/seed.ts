import { prisma } from "./prisma.js";

async function main() {
  // Կատեգորիա
  const silk = await prisma.category.create({
    data: { name: "Մետաքսյա" },
  });

  // Ապրանք՝ տարբերակներով (գույն/չափ)
  await prisma.product.create({
    data: {
      name: "Դասական մետաքսյա գլխաշոր",
      description: "Փափուկ, թեթև, ամենօրյա կրելու համար",
      price: 12000,
      imageUrl: "https://via.placeholder.com/400",
      categoryId: silk.id,
      showColor: true,
      showSize: true,
      discountPercent: 15,
      showDiscount: true,
      variants: {
        create: [
          { color: "Կարմիր", size: "140x140", stock: 5 },
          { color: "Կապույտ", size: "140x140", stock: 3 },
          { color: "Սև", size: "90x90", stock: 8 },
        ],
      },
    },
  });

  console.log("✅ Փորձնական տվյալները ավելացվեցին");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });   